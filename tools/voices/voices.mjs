// `npm run voices`: extracts every NPC line, sets up Qwen3-TTS on first use and generates the clips.
//   npm run voices                      all missing clips
//   npm run voices -- --limit 12        quick test
//   npm run voices -- --speaker "Gregory Bacon"
//   npm run voices -- --reset-voice "Gregory Bacon"   new reference and clear this speaker's clips
//   npm run voices -- --lines-only      just refresh tools/voices/lines.json
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const venv = join(here, '.venv');
const python = join(venv, process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const marker = join(venv, '.slopperia-ready');
const args = process.argv.slice(2);
const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1' };

function run(command, commandArgs, label) {
  const r = spawnSync(command, commandArgs, { stdio: 'inherit', env });
  if (r.status !== 0) {
    console.error(`\n${label} failed.`);
    process.exit(r.status ?? 1);
  }
}
const has = (command, probe) => spawnSync(command, probe, { stdio: 'ignore' }).status === 0;

const reset = args.some((arg) => arg === '--reset-voice' || arg.startsWith('--reset-voice='));
if (reset && (args.length !== 2 || args[0] !== '--reset-voice' || !args[1].trim() || args[1].startsWith('-'))) {
  console.error('Usage: npm run voices -- --reset-voice "Gregory Bacon"');
  process.exit(1);
}
if (!args.includes('--index-only')) run(process.execPath, ['--no-warnings', join(here, 'extract.mjs')], 'Extracting lines');
if (args.includes('--lines-only')) process.exit(0);

if (!reset && !has('ffmpeg', ['-version'])) {
  console.error('ffmpeg is required to encode the clips. Install it with:\n  winget install Gyan.FFmpeg\nthen open a new terminal.');
  process.exit(1);
}

if (!existsSync(marker)) {
  console.log('\nFirst run: creating a Python environment and installing Qwen3-TTS (several GB).');
  const base = ['python', 'python3', 'py'].find((c) => has(c, ['--version']));
  if (!base) {
    console.error('Python 3.10 or newer is required: https://www.python.org/downloads/');
    process.exit(1);
  }
  run(base, ['-m', 'venv', venv], 'Creating the environment');
  run(python, ['-m', 'pip', 'install', '--upgrade', 'pip'], 'Upgrading pip');
  // CUDA build of PyTorch first so qwen-tts does not pull in the CPU-only one.
  run(python, ['-m', 'pip', 'install', 'torch', '--index-url', 'https://download.pytorch.org/whl/cu128'], 'Installing PyTorch');
  run(python, ['-m', 'pip', 'install', '-U', 'qwen-tts', 'soundfile', 'huggingface_hub'], 'Installing qwen-tts');
  console.log('\nDownloading the VoiceDesign and Base models (about 6 GB, cached for later runs).');
  run(
    python,
    ['-c', "from huggingface_hub import snapshot_download as d; d('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign'); d('Qwen/Qwen3-TTS-12Hz-0.6B-Base'); d('Qwen/Qwen3-TTS-Tokenizer-12Hz')"],
    'Downloading the models',
  );
  writeFileSync(marker, new Date().toISOString());
}

run(python, [join(here, 'generate.py'), ...args], 'Generating clips');
