#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Durasi dan segmen bicara dari file audio (deteksi jeda dengan ffmpeg).

  python probe_audio.py voice.mp3 [--noise -30] [--min-silence 0.35]
Keluaran JSON: {"duration": detik, "speech": [[mulai, selesai], ...]}
"""
import argparse, json, re, subprocess, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--noise", type=float, default=-30, help="ambang sunyi dB")
    ap.add_argument("--min-silence", type=float, default=0.35, help="jeda minimal (detik)")
    a = ap.parse_args()

    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", a.audio], capture_output=True, text=True)
    if d.returncode != 0 or not d.stdout.strip():
        sys.exit("ffprobe gagal membaca audio: " + d.stderr.strip())
    dur = float(d.stdout.strip())

    r = subprocess.run(["ffmpeg", "-i", a.audio, "-af",
                        f"silencedetect=noise={a.noise}dB:d={a.min_silence}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]

    speech, pos = [], 0.0
    for i, s in enumerate(starts):
        if s - pos > 0.05:
            speech.append([round(pos, 2), round(s, 2)])
        pos = ends[i] if i < len(ends) else dur
    if dur - pos > 0.05:
        speech.append([round(pos, 2), round(dur, 2)])
    print(json.dumps({"duration": round(dur, 2), "speech": speech}, ensure_ascii=False))


if __name__ == "__main__":
    main()
