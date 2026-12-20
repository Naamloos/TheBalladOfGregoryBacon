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

parser = argparse.ArgumentParser(allow_abbrev=False)
parser.add_argument("--reset-voice", metavar="NAME", help="redesign one reference and remove that speaker's clips")
parser.add_argument("--out", default=str(ROOT / "public" / "voices"))
parser.add_argument("--speaker", help="only generate this speaker")
parser.add_argument("--limit", type=int, help="stop after this many new clips (for a quick test)")
parser.add_argument("--batch", type=int, default=4)
parser.add_argument("--bitrate", default="16k")
parser.add_argument("--index-only", action="store_true", help="just rewrite index.json from the clips on disk")
parser.add_argument("--regenerate", action="store_true", help="replace clips that already exist")
args = parser.parse_args()
reset = args.reset_voice
if reset is not None and (len(sys.argv) != 3 or sys.argv[1] != "--reset-voice" or not reset.strip()):
    parser.error("use --reset-voice alone with one speaker name")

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


if reset and not any(line["speaker"] == reset for line in lines):
    parser.error(f"unknown speaker: {reset!r}")

if args.index_only:
    print(f"{write_index()} clips indexed")
    sys.exit(0)

selected = reset or args.speaker
todo = [
    line for line in lines
    if (not selected or line["speaker"] == selected)
    and (reset or args.regenerate or not (out / f"{line['id']}.ogg").exists())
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

# Phase 1: one VoiceDesign take per character.
def design_references(missing, *, randomize=False):
    # Runs in a function so the 1.7B model is released before the clone model loads.
    print(f"Designing {len(missing)} reference voices", flush=True)
    design = load(DESIGN_MODEL)
    for speaker in missing:
        if randomize:
            torch.seed()
        else:
            torch.manual_seed(zlib.crc32(speaker.encode("utf-8")))
        wavs, rate = design.generate_voice_design(
            text=reference_text,
            language="English",
            instruct=f"{gender.get(speaker, 'male').capitalize()} speaker. {hints.get(speaker, hints[''])} {style}",
        )
        dest = ref_path(speaker)
        with tempfile.TemporaryDirectory(dir=REFS) as tmp:
            take = Path(tmp) / dest.name
            sf.write(take, wavs[0], rate)
            if not sf.info(take).frames:
                raise ValueError(f"Empty reference for {speaker}")
            take.replace(dest)
        print(f"  reference: {speaker or '(narrator)'}", flush=True)


if reset:
    if any(name != reset and ref_path(name) == ref_path(reset) for name in gender):
        parser.error(f"{reset!r} shares a reference path with another speaker")
    design_references([reset], randomize=True)
    try:
        for line in todo:
            (out / f"{line['id']}.ogg").unlink(missing_ok=True)
    finally:
        print(f"{write_index()} clips indexed")
    print(f'Listen to {ref_path(reset)}, then run: npm run voices -- --speaker "{reset}"')
    sys.exit(0)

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
