# Laporan: "Napoleon vs Kelinci" (1807)

## Yang berubah
- **Dunia**: Italia abad pertengahan diganti estate Napoleonic dekat Paris: chateau neoklasik, tenda pesta, kandang kelinci (hurdle anyaman + gerbang), rumah tetangga, lapangan perburuan, jalan kerikil, poplar/plane tree. `build.ts` ditulis ulang; `world.ts` tetap (mesin posing/sky/fog).
- **Karakter** (`toon.ts`): Napoleon (bicorne khas, seragam navy-gold, sash merah, epaulette), Berthier/marshal/guard/general (bicorne kecil, shako), lady (bonnet + gaun empire), farmer/straw hat, cook, girl, Chandler (wig bubuk). Kelinci beranimasi (`drawRabbit`: squash-stretch lompat, telinga jatuh-bangun, kaki depan-belakang, mengunyah, memanjat), kucing, kereta berline + kuda (roda berputar), musket, wortel, kantong belanja.
- **Shot list**: 27 shot (dari 24), semuanya mulai/berhenti di batas VO yang TERUKUR. Rentang shot tidak lagi memakai durasi paragraf proyek lama.
- **Timing**: `vo.mp3` (142.24 s) diukur peta diamnya (RMS per 20 ms). Temuan penting: words.json dan part_bounds.json sedikit meleset (~±0.3 s di peralihan paragraf, dan beberapa batas kata tertukar), VO juga ±0.55 s lebih panjang dari words.json. Semua shot, pose, dan SFX sekarang dipatok ke span voiced hasil ukur, bukan ke words.json mentah.
- **Subtitle**: `Captions.tsx` tidak diubah (masih membaca words.json); zona aman y1430.
- **Musik & SFX** (`scripts/audio/kelinci_sound.py`): harpsichord, pluck string, natural horn, timpani, side drum; SFX tonal (thump kelinci, kancing berderak, gerbang kandang, roda kereta, kuda, fanfare).
- **Total durasi**: 4340 frame (144.67 s), VO selesai 141.44 s, hold 2.8 s di finale.

## File
- Ditulis ulang: `src/videos/kelinci/story.ts`, `toon.ts`, `cast.ts`, `build.ts`
- Diubah ringan: `world.ts` (komentar), `KelinciShort.tsx` (nama), `lights.ts` (elevasi golden 14°), `scripts/stills.mjs` (id komposisi + inputProps)
- Baru: `scripts/pixdiff.mjs` (QA gerak), `scripts/audio/kelinci_sound.py`, `out/kelinci/*`

## Typecheck
`npx tsc --noEmit` lulus (0 error).

## Pixel-diff per shot (2 frame berjarak 0.4 s, scale 0.5, ambang 1.0)
| Shot | Frame | mean abs diff | Status |
|---|---|---|---|
| 1 | 33 → 45 | 4.92 | ok |
| 2 | 151 → 163 | 3.11 | ok |
| 3 | 280 → 292 | 5.15 | ok |
| 4 | 414 → 426 | 8.59 | ok |
| 5 | 576 → 588 | 7.44 | ok |
| 6 | 705 → 717 | 3.92 | ok |
| 7 | 868 → 880 | 6.66 | ok |
| 8 | 1072 → 1084 | 8.94 | ok |
| 9 | 1280 → 1292 | 10.70 | ok |
| 10 | 1418 → 1430 | 13.23 | ok |
| 11 | 1533 → 1545 | 8.96 | ok |
| 12 | 1646 → 1658 | 8.16 | ok |
| 13 | 1766 → 1778 | 14.17 | ok |
| 14 | 1958 → 1970 | 61.94 | ok |
| 15 | 2275 → 2287 | 22.28 | ok |
| 16 | 2490 → 2502 | 2.68 | ok |
| 17 | 2629 → 2641 | 3.92 | ok |
| 18 | 2785 → 2797 | 3.99 | ok |
| 19 | 3004 → 3016 | 4.96 | ok |
| 20 | 3319 → 3331 | 4.34 | ok |
| 21 | 3479 → 3491 | 8.22 | ok |
| 22 | 3688 → 3700 | 5.71 | ok |
| 23 | 3862 → 3874 | 7.02 | ok |
| 24 | 4007 → 4019 | 3.30 | ok |
| 25 | 4154 → 4166 | 4.85 | ok |
| 26 | 4269 → 4281 | 25.77 | ok |
| 27 | 4311 → 4323 | 20.58 | ok |

Semua 27 shot bergerak (minimum 2.68 di shot 16, ambang 1.0). Tidak ada shot statis.

## Stills
`out/kelinci/key_<frame>.jpg` (satu frame kunci per paragraf VO, 13 file, scale 0.5).

## Audio
Mix: -15.0 LUFS (loudnorm ffmpeg: -15.11), true peak -0.89 dBTP, peak 0.85 (< 0.9).
Stem: voice -13.72, music -23.72, sfx -29.72 LUFS; music - sfx = 6.0 dB (musik +3 dB, SFX -6 dB relatif musik).
File: `out/kelinci/mix.wav`, `stem_voice.wav`, `stem_music.wav`, `stem_sfx.wav` (48 kHz, 24-bit, 144.667 s).

## Masalah / catatan
- words.json meleset dari audio asli di beberapa titik (contoh: "di" dan "antara" bertimestamp sama); subtitle karena itu bisa sedikit tidak sinkron dengan VO. Fix sebenarnya butuh re-align transkrip; tidak dikerjakan karena file alat/transkrip diminta tidak diubah.
- `public/` hanya berisi vo.mp3; mix.wav disalin orkestrator saat render akhir (`{"audio":"mix"}` inputProps).
