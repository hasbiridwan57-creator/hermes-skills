---
name: procedural-sfx
description: Generate sound effects, UI sounds, and music beds procedurally for any video or animation — pure Python stdlib, no samples, no licenses, no API keys, identical output every run. Use when adding SFX, a music bed, or audio polish to a motion graphic, explainer, promo, game, or any video (Remotion, HTML canvas, After Effects, anything); when you want whooshes, clicks, pops, risers, impacts, chimes, typing, a scratch/line-draw, or a chord pad in a chosen musical key; when the user wants sound but has no audio files or no ElevenLabs/audio credits; when audio must be mastered to -14 LUFS for social platforms; or to replace the sample-based SFX in other skills with generated, license-free equivalents.
license: MIT
metadata:
  author: adapted from whaleyxbt/claude-motion (sfx engine)
  version: "1.0.0"
  updated: "2026-11-17"
---

# procedural-sfx — SFX & musik bed prosedural (Python murni)

Engine ini menyintesis semua suara dari Python stdlib: **tanpa sampel, tanpa
lisensi, tanpa API key, tanpa install**. Hasilnya sama persis setiap dijalankan
(seed diatur). 48 kHz stereo, auto-master ke −14 LUFS.

Paling berguna buat melengkapi video dari skill lain (Motion Format, Bang
Motion, web apa pun) yang butuh **efek suara bebas lisensi** tanpa menghabiskan
kredit ElevenLabs.

## Cepat mulai

```bash
cd <skill>/scripts
python3 render.py --list                      # daftar generator + fungsinya
python3 render.py cues_demo.py --out out/demo.wav   # render demo 12 detik
```

Semua perintah dijalankan dari folder `scripts/` (supaya `import sfx` ketemu).

## Alur pakai untuk video

1. **Tentukan beatnya** — momen apa di video yang butuh suara, di detik
   berapa. Ambil dari timeline/komposisi videomu (atau dari `kata.js`/
   naskah bila pakai Motion Format). Tidak wajib timeline JSON: cukup tahu
   detiknya.
2. **Tulis cue sheet** `cues_<video>.py` (salin dari `cues_demo.py`):
   - kalau videomu punya timeline JSON → set `TIMELINE = "..."` dan baca
     beatnya lewat nama (`tl["s1"]["exit"]`), seperti cara claude-motion;
   - kalau tidak → set `DURATION = 12.0` dan tulis setiap beat sebagai
     **waktu absolut** dalam detik.
3. **Rangkai suara** di `score(mix, tl)` — lihat menu generator di bawah.
4. **Render**: `python3 render.py cues_<video>.py --out out/<video>.wav`
5. **Mux ke video** (ffmpeg), atau kasih WAV-nya ke pipeline videomu:
   `ffmpeg -i video.mp4 -i out/<video>.wav -c:v copy -map 0:v:0 -map 1:a:0 out.mp4`

## Menu generator (`sfx/synth.py`)

Satu generator per niat desain. Freq = Hz; suara musikal sebaiknya diambil
dari nada kunci videomu.

| Generator | Untuk |
|---|---|
| `whoosh(dur, f0, f1, peak)` | gerak, reveal, transisi. `f0→f1` menentukan arah (naik=masuk, turun=keluar) |
| `click(freq, dur)` | UI snap ke step, toggle, tick. Freq tinggi = bunyi kecil |
| `key()` | satu ketukan keyboard (tiap panggilan beda); untuk mengetik pakai `mix.typing()` |
| `blip(freq, dur, tau)` | blip tonal lembut: kata/elemen mendarat, satu nada. Jaga freq di kunci |
| `pop(f0, f1, dur)` | pop bernada: badge/chip/callout muncul. Naikkan `f0` di sekuens |
| `chime(freqs, dur, tau)` | akor lonceng: sukses, kedatangan, payoff. `freqs` dari kunci video |
| `impact(dur)` | dentum rendah untuk hero moment. **Sekali per video** |
| `riser(dur, f0, f1)` | build-up menuju payoff. Akhiri tepat di hit-nya; satu riser besar per video |
| `scratch(dur)` | pensil di kertas: sketsa/garis yang tergambar |
| `pad(duration, chords, ...)` | musik bed di bawah semuanya (stereo). `chords=[(mulai_s, [freqs]), ...]` |
| `envelope(points)` | kurva gain piecewise-linear, untuk volume pad / ducking |

Blok DSP lanjutan di `sfx/dsp.py`: osilator band-limited (saw/pulse/sine),
filter (SVF, biquad), delay ping-pong, **reverb Freeverb**, kompresor bus,
softclip — untuk kebutuhan lebih dari one-shot di atas.

## API mixer (`Mix`)

```python
mix = Mix(duration, seed=11)
mix.put(t, samples, gain=1.0, pan=0.0)          # mono di t detik; pan -1 kiri..+1 kanan
mix.put_stereo(t, left, right, gain=1.0)        # sumber stereo (mis. pad)
mix.typing(start, end, chars, gain=(.16,.26))   # satu ketukan per karakter, di-humanize
stats = mix.master(target_lufs=-14.0)           # soft-clip + gain ke target loudness
mix.write("out/sfx.wav")                        # 16-bit stereo WAV
```

`stats` = `{"lufs", "peak_db", "drive"}`. Bila mix terlalu jarang untuk
mencapai −14 tanpa menghancurkan (banyak hit pendek + hening), engine
mencetak peringatan dan keluar lebih pelan — perbaiki dengan suara sustained
(pad, tail panjang), jangan dipaksa.

## Aturan taste (dari asalnya di claude-motion)

- **Pad/musik bed** di bawah semuanya, gain kecil (≈0.03); pakai `envelope`
  untuk duck saat narasi/impact dan lift di payoff.
- **Satu impact besar per video**, tepat di momen puncak.
- **Satu riser** besar menuju payoff itu; akhiri persis sebelum hit.
- **Panning** memberi lebar: sekuens elemen dikemas dari kiri ke kanan
  (`pan=-0.4 + i*0.27`).
- **Semua nada musikal dari satu kunci** (mis. D major) — bed, chime, blip,
  pop selaras.
- `t` **selalu dari beat/timeline**, bukan angka diketik asal, supaya suara
  tidak meleset dari gambar. Offset dari beat boleh (`exit + 0.05`).
- Re-timing = ubah durasi/beat di cue sheet lalu render ulang.

## Catatan

- Seed default 11 → output identik tiap render. `--seed`/`SEED` mengubahnya.
- Loudness memakai ITU-R BS.1770-4 / EBU R128 (match `ffmpeg ebur128`);
  true peak dijaga ≤ −2 dBFS supaya setelah encode AAC tetap ≤ −1 dBTP.
- Kredit: engine diadaptasi dari https://github.com/whaleyxbt/claude-motion
  (folder `sfx/`), lisensi MIT. Dipasangkan mandiri di sini tanpa Remotion.
