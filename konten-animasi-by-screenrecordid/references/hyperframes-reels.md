# HyperFrames reels (koleksi animation-skills)

Engine untuk reel bercerita 9:16 dari koleksi `claude-animation-skills`: tiap gaya punya `SKILL.md`, `build.py`, `template.html`. Gaya yang dipakai: `stick-figure` (30–45 dtk, caption per kata), `low-poly` (PS1 retro, singkat). Beda dengan engine HTML bawaan skill ini.

## Setup
```bash
KIT=~/animation-skills/kit
bash $KIT/setup.sh          # three.js + Playwright Chromium + GSAP + HyperFrames
bash $KIT/setup.sh --voice  # ~1 GB: Kokoro + parakeet (English)
sed -i '' 's/\r$//' $KIT/setup.sh $ENGINE/make.sh   # arsip RAR pakai CRLF: set -euo pipefail\r gagal
```

## Alur stick-figure
```bash
cp -r $ENGINE/template ~/reels/<nama>
# isi script.json (array kalimat), captions.json, web/shots.js
$KIT/.venv/bin/python $ENGINE/tools/tts_kokoro.py       # voice English; atau edge-tts untuk ID
$KIT/.venv/bin/python $ENGINE/tools/align.py audio/vo.wav  # menulis web/words.js + web/warp.js
WORKERS=6 bash $ENGINE/make.sh ~/reels/<nama> keep
```
Output `<nama>.mp4`. `make.sh` otomatis: trim VO → align → music/SFX → render 12 shot paralel → mux loudnorm −14 LUFS.

## Voiceover Bahasa Indonesia
Kokoro **tidak punya voice Indonesia** (54 voice: en/zh/jp/...). Pakai edge-tts:
```bash
~/lemo-opuscar/.venv/bin/python ~/lemo-opuscar/core/tts/tts_zh.py lines.json audio/ \
  --voice id-ID-GadisNeural    # atau id-ID-ArdiNeural (maskulin)
```
`align.py` bawaan memakai parakeet **English-only** → untuk ID tulis aligner lokal: faster-whisper `small`, `language='id'`, `vad_filter=True`, `beam_size=5`, `temperature=0`, `word_timestamps=True`. Salin `make.sh` ke folder reel, ganti baris align dengan aligner ID, dan set `ENGINE`/`KIT` ke path absolut (path relatif dari salinan salah).

## Retiming saat durasi VO berubah
`align.py` menulis `audio/words_ref.json`. Bila naskah berubah, **hapus file itu** sebelum align agar take baru jadi referensi. Jika script berubah tapi word count sama, `warp.js` menggeser shot otomatis. Bila word count beda, tulis ulang `start`/`end` di `web/shots.js` mengikuti `audio/lines.json` (start tiap kalimat), dan **geser cue `audio.py` ke timeline baru**. Verifikasi urutan: `start` naik, `end[i] <= start[i+1]`, tidak ada shot durasi nol.

## Animasi karakter per frasa (wajib)
Rig `drawStick` menerima `bob`, `lean`, `headTilt`, `squash`, `arms`, `legs`, `face` (eyes/mouth/brow/blink). Pasang aksi di SETIAP shot yang menampilkan karakter: sapuan tangan, goresan kuas, kepala menunduk, tersedak, megang pipi, goyah berurutan (phase beda per orang), palu hakim, tangan terangkat, lompat. Semua dari `t` atau `lt` via `Math.sin`/`kf` — deterministik. Cek efektif: diff piksel area karakter antar frame 0,5 dtk harus jauh lebih besar dari diff area background; bila mirip, karakter diam dan hanya kamera yang bergerak. `drawGavel` dan prop serupa didefinisikan di `env2.js`.

## Jebakan render (diam-diam, tanpa error)
- **Signature helper beda:** `lib.js` punya `fillStroke(ctx, fill, lw, stroke)` — bukan `(ctx, pathFn, fill, stroke, lw)`. Props/background yang ditulis dengan format path-first tak tergambar sama sekali (hasil tampak gradient polos) tanpa error JS. Definisikan helper `shape(ctx, pathFn, fill, stroke, lw)` yang `beginPath()` lalu `pathFn()` sebelum pakai.
- **Transform kamera:** `applyCam()` memanggil `setTransform`. Background ruangan digambar dalam screen space di dalam `ctx.save()/restore()`; karakter/props digambar setelah `applyCam(ctx, cam, 1)`. Jangan campur keduanya.
- **Burst/glow menimpa subjek:** efek radial besar membuat tengkorak/jam tak terbaca. Kecilkan radius (<120), alpha ≤0.35, pindahkan ke samping.
- **Model Kokoro korup:** `kokoro-v1.0.onnx` harus ~325 MB, `voices-v1.0.bin` ~28 MB. File kecil/terpotong → `InvalidProtobuf`/`BadZipFile`. Unduh ulang dari `github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/`.
- **Caption lama tertinggal:** bila align gagal, `web/words.js` tetap berisi kata dari template lama. Cek isinya sebelum render stills.

## Verifikasi wajib sebelum kirim
```bash
NODE_PATH=$KIT/node_modules node $ENGINE/tools/render.js stills 1.5,9,21,39,54
ffmpeg -y -i out.mp4 -vf fps=5 qa/f%04d.png    # tiap 0,2 dtk
```
Hitung per frame: `std < 5` = flat, `mean < 12 / > 242` = hitam/putih, `pixel-diff > 30` hanya boleh di transisi. Cek caption dengan crop zona y≈64–77% tinggi frame (vison sering timeout pada sheet besar).
