"""Generates NPC voice clips with Qwen3-TTS.

Each character gets one reference take, designed with the VoiceDesign model from their description
in voices.json and kept in tools/voices/refs. Every other line is then spoken by the Base model
cloning that take, so the voice stays identical across all of a character's lines. Clips land in public/voices/<id>.ogg (Opus) and the ids of
the clips that exist are listed in public/voices/index.json for the game to check.
Existing clips are skipped, so an interrupted run resumes where it stopped.
"""
import argparse
import gc
import json
import subprocess
import sys
import tempfile
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).parent
DESIGN_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
CLONE_MODEL = "Qwen/Qwen3-TTS-12Hz-0.6B-Base"

parser = argparse.ArgumentParser()
parser.add_argument("--out", default=str(ROOT / "public" / "voices"))
parser.add_argument("--speaker", help="only generate this speaker")
parser.add_argument("--limit", type=int, help="stop after this many new clips (for a quick test)")
parser.add_argument("--batch", type=int, default=4)
parser.add_argument("--bitrate", default="16k")
parser.add_argument("--index-only", action="store_true", help="just rewrite index.json from the clips on disk")
parser.add_argument("--regenerate", action="store_true", help="replace clips that already exist")
args = parser.parse_args()

out = Path(args.out)
out.mkdir(parents=True, exist_ok=True)
config = json.loads((HERE / "voices.json").read_text(encoding="utf-8"))
style, hints = config["_style"], config["voices"]
lines = json.loads((HERE / "lines.json").read_text(encoding="utf-8"))
wanted = {line["id"] for line in lines}


def write_index():
    ids = sorted(p.stem for p in out.glob("*.ogg") if p.stem in wanted)
    (out / "index.json").write_text(json.dumps(ids, separators=(",", ":")), encoding="utf-8")
    return len(ids)


if args.index_only:
    print(f"{write_index()} clips indexed")
    sys.exit(0)

todo = [
    line for line in lines
    if (args.regenerate or not (out / f"{line['id']}.ogg").exists())
    and (not args.speaker or line["speaker"] == args.speaker)
]
if args.limit:
    todo = todo[: args.limit]
print(f"{len(lines)} lines, {len(todo)} to generate", flush=True)
if not todo:
    print(f"{write_index()} clips indexed")
    sys.exit(0)

if not torch.cuda.is_available():
    print("CUDA is not available. Generation would take days on a CPU; aborting.", file=sys.stderr)
    sys.exit(1)

REFS = HERE / "refs"
REFS.mkdir(exist_ok=True)
reference_text = config["_reference"]


def slug(speaker):
    return "".join(c if c.isalnum() else "-" for c in speaker.lower()).strip("-") or "narrator"


def ref_path(speaker):
    return REFS / f"{slug(speaker)}.flac"


try:
    import flash_attn  # noqa: F401  (optional; there is no official Windows wheel)
    ATTENTION = "flash_attention_2"
except ImportError:
    ATTENTION = "sdpa"
print(f"Attention: {ATTENTION}", flush=True)


def load(name):
    return Qwen3TTSModel.from_pretrained(name, device_map="cuda:0", dtype=torch.bfloat16, attn_implementation=ATTENTION)


speakers = sorted({line["speaker"] for line in todo})
gender = {line["speaker"]: line["voice"] for line in lines}

# Phase 1: one VoiceDesign take per character that does not have one yet (delete a file in refs/ to redo it).
def design_references(missing):
    # Runs in a function so the 1.7B model is released before the clone model loads.
    print(f"Designing {len(missing)} reference voices", flush=True)
    design = load(DESIGN_MODEL)
    for speaker in missing:
        torch.manual_seed(zlib.crc32(speaker.encode("utf-8")))
        wavs, rate = design.generate_voice_design(
            text=reference_text,
            language="English",
            instruct=f"{gender.get(speaker, 'male').capitalize()} speaker. {hints.get(speaker, hints[''])} {style}",
        )
        sf.write(ref_path(speaker), wavs[0], rate)
        print(f"  reference: {speaker or '(narrator)'}", flush=True)


missing = [s for s in speakers if not ref_path(s).exists()]
if missing:
    design_references(missing)
    gc.collect()
    torch.cuda.empty_cache()

# Phase 2: every line cloned from its character's reference.
clone = load(CLONE_MODEL)

# Trims silence from both ends, then encodes mono speech-tuned Opus.
trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04"
filters = f"{trim},areverse,{trim},areverse"


def encode(wav, rate, dest):
    part = dest.with_suffix(".part")
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "clip.wav"
        sf.write(src, wav, rate)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", filters, "-ac", "1",
             "-c:a", "libopus", "-b:a", args.bitrate, "-application", "voip", "-f", "ogg", str(part)],
            check=True,
        )
        part.replace(dest)  # a clip appears only once it is complete, even if the run is interrupted


def spoken(text):
    # One-word pieces ("Bun", "and") need a stop so the model does not run on.
    return text if text[-1] in ".!?," else text + ","


# Batches mix speakers (each line carries its own voice prompt) and are sorted by length, so
# every batch is full and padding stays small. This is much faster than one speaker at a time.
prompts = {}


def prompt_for(speaker):
    if speaker not in prompts:
        prompts[speaker] = clone.create_voice_clone_prompt(ref_audio=str(ref_path(speaker)), ref_text=reference_text)[0]
    return prompts[speaker]


def synthesize(batch):
    """Returns (line, wav, rate) for each line, halving the batch if the GPU runs out of memory."""
    torch.manual_seed(1234)
    try:
        wavs, rate = clone.generate_voice_clone(
            text=[spoken(line["text"]) for line in batch],
            language=["English"] * len(batch),
            voice_clone_prompt=[prompt_for(line["speaker"]) for line in batch],
            # 12 tokens per second of audio; the cap stops a runaway take from stalling the batch.
            max_new_tokens=min(1500, int(max(len(line["text"]) for line in batch) * 1.6) + 64),
        )
        return [(line, wav, rate) for line, wav in zip(batch, wavs)]
    except Exception as error:  # a bad batch should not lose the run
        if len(batch) == 1:
            print(f"  failed: {batch[0]['text'][:60]}: {error}", file=sys.stderr, flush=True)
            return []
        torch.cuda.empty_cache()
        half = len(batch) // 2
        return synthesize(batch[:half]) + synthesize(batch[half:])


todo.sort(key=lambda line: len(line["text"]))
done = 0
total = len(todo)
with ThreadPoolExecutor(max_workers=4) as pool:
    pending = []
    for start in range(0, total, args.batch):
        for line, wav, rate in synthesize(todo[start : start + args.batch]):
            pending.append(pool.submit(encode, wav, rate, out / f"{line['id']}.ogg"))
            done += 1
        print(f"[{done}/{total}]", flush=True)
        if (start // args.batch) % 25 == 24:
            write_index()  # so the game can use the clips finished so far
    for job in pending:
        job.result()

if not args.speaker and not args.limit:
    # Drop clips for lines that no longer exist.
    for stale in out.glob("*.ogg"):
        if stale.stem not in wanted:
            stale.unlink()
print(f"{write_index()} clips indexed, {total - done} failed")
