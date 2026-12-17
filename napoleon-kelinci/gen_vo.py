#!/usr/bin/env python3
"""Generate VO per-paragraph via Google AI Studio TTS. Key dari env GOOGLE_AI_KEY.
Output: vo/parts/pN.raw (PCM 24kHz 16-bit mono), vo/manifest.json."""
import json, os, sys, time, urllib.request, urllib.error
from pathlib import Path

KEY = os.environ["GOOGLE_AI_KEY"]
PROJECT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
MODEL = os.environ.get("TTS_MODEL", "gemini-2.5-flash-preview-tts")
VOICE = os.environ.get("TTS_VOICE", "Charon")
RATE = 24000

parts = [p.strip() for p in (PROJECT / "vo/teks-vo.txt").read_text().split("\n\n") if p.strip()]
outdir = PROJECT / "vo/parts"
outdir.mkdir(parents=True, exist_ok=True)
manifest = []

def call(model, text):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}},
        },
    }
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read())

for i, text in enumerate(parts, 1):
    dest = outdir / f"p{i}.raw"
    if dest.exists() and dest.stat().st_size > 1000:
        manifest.append({"part": i, "skip": True, "bytes": dest.stat().st_size})
        print(f"p{i}: skip (sudah ada)"); continue
    try:
        d = call(MODEL, text)
        parts_out = d["candidates"][0]["content"]["parts"]
        import base64
        pcm = b"".join(base64.b64decode(p["inlineData"]["data"]) for p in parts_out if "inlineData" in p)
        dest.write_bytes(pcm)
        dur = len(pcm) / (RATE * 2)
        manifest.append({"part": i, "model": MODEL, "voice": VOICE, "bytes": len(pcm), "dur_s": round(dur, 2), "chars": len(text)})
        print(f"p{i}: OK {dur:.1f}s")
    except urllib.error.HTTPError as e:
        msg = e.read().decode()[:400]
        manifest.append({"part": i, "error": f"HTTP {e.code} {msg}"})
        print(f"p{i}: GAGAL HTTP {e.code}: {msg}", flush=True)
    except Exception as e:
        manifest.append({"part": i, "error": str(e)})
        print(f"p{i}: GAGAL {e}", flush=True)
    (PROJECT / "vo/manifest.json").write_text(json.dumps(manifest, indent=1))
    if i < len(parts):
        time.sleep(3)

print("DONE")
