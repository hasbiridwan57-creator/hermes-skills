#!/usr/bin/env python3
"""procedural-sfx — render a cue sheet to a mastered stereo WAV (pure stdlib).

Two ways to give it a duration:

1. A cue sheet whose TIMELINE points to a timeline JSON with a "duration" key
   (the claude-motion way). Sound is locked to the picture's beat names.
2. A cue sheet that defines DURATION (a float, seconds) and writes every
   beat as an absolute time — no timeline JSON needed. Use this for videos
   built outside the claude-motion repo.

    python3 render.py path/to/cues.py --out public/sfx.wav
    python3 render.py --list
"""
import argparse
import importlib.util
import inspect
import sys

from sfx import synth
from sfx.mix import Mix


def list_generators():
    for name, fn in inspect.getmembers(synth, inspect.isfunction):
        if fn.__module__ != synth.__name__ or name.startswith("_"):
            continue
        doc = (fn.__doc__ or "").strip().splitlines()[0] if fn.__doc__ else ""
        print(f"{name}{inspect.signature(fn)}\n    {doc}")


def load_cues(path):
    spec = importlib.util.spec_from_file_location("cues", path)
    cues = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cues)
    if not hasattr(cues, "score"):
        sys.exit(f"{path} needs a score(mix, tl) function")
    return cues


def main():
    ap = argparse.ArgumentParser(prog="render.py", description="Render a cue sheet to a mastered WAV.")
    ap.add_argument("cues", nargs="?", help="cue sheet: a .py file with score(mix, tl)")
    ap.add_argument("--duration", type=float, help="override duration (s); beats must be absolute times")
    ap.add_argument("--out", help="output WAV (default: the cue sheet's OUT, else sfx.wav)")
    ap.add_argument("--seed", type=int, help="override the RNG seed (default 11)")
    ap.add_argument("--lufs", type=float, help="override target loudness (default -14)")
    ap.add_argument("--list", action="store_true", help="list sound generators and exit")
    args = ap.parse_args()

    if args.list:
        list_generators()
        return
    if not args.cues:
        ap.error("pass a cue sheet, or --list")

    cues = load_cues(args.cues)

    duration = args.duration
    if duration is None:
        timeline = getattr(cues, "TIMELINE", None)
        if timeline:
            import json
            with open(timeline) as f:
                tl = json.load(f)
            duration = tl["duration"]
        elif hasattr(cues, "DURATION"):
            duration = cues.DURATION
        else:
            sys.exit(f"{args.cues} needs TIMELINE (with a duration key) or DURATION (float seconds)")
        tl = tl if timeline else {}
    else:
        tl = {}

    out = args.out or getattr(cues, "OUT", "sfx.wav")
    seed = args.seed if args.seed is not None else getattr(cues, "SEED", 11)
    target = args.lufs if args.lufs is not None else getattr(cues, "TARGET_LUFS", -14.0)

    mix = Mix(duration, seed=seed)
    cues.score(mix, tl)
    stats = mix.master(target_lufs=target)
    mix.write(out)
    print(
        f"wrote {out}: {duration}s, {mix.count} sounds, "
        f"{stats['lufs']:.1f} LUFS, true peak {stats['peak_db']:.1f} dBFS, drive {stats['drive']}"
    )


if __name__ == "__main__":
    main()
