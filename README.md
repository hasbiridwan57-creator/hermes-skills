# Video-Making Skills (Hermes) + contoh proyek "Napoleon vs Kelinci"

Paket skill [Hermes Agent](https://hermes-agent.nousresearch.com) untuk membuat video animasi pendek (YouTube Shorts / Reels / TikTok), plus satu proyek contoh yang dibuat dengan skill-skill ini: `NAPOLEON-KELINCI-short.mp4`.

## Skill

| Folder | Peran |
|---|---|
| `konten-animasi-by-screenrecordid/` | Mesin cartoon-3d (dan repo pendukung): karakter 2D di dunia 3D, gaya "painted ink". Ada `repos/cartoon-3d/SKILL.md` dan template bridge (`toon.ts`, `world.ts`, `story.ts`, dst.) |
| `video-motion/` | SOP induk pembuatan video motion: brief → gaya → naskah → VO → render |
| `motion-format/` | Alur kerja + resep gaya + mesin render + suara |
| `motion-design-qa/` | Audit adegan: cek kosong, kaku, atau terasa seperti slide |
| `procedural-sfx/` | Sound effect dan musik prosedural |

## Contoh proyek: Napoleon vs Kelinci (1807)

Di `napoleon-kelinci/` — kode sumber Remotion yang dipakai untuk memproduksi short 144 dtk (1080x1920, VO Bahasa Indonesia, subtitle per-kata):

- `src/videos/kelinci/` — mesin animasi: `cast.ts` (pose karakter per shot), `story.ts` (shot list + kamera), `toon.ts` (gambar karakter), `world.ts` (scene 3D), `Captions.tsx`, `KelinciShort.tsx`
- `BRIEF.md`, `SCRIPT.md`, `REPORT.md` — brief, naskah final, laporan produksi
- `fix_caption_sync.py`, `align_words.py`, `transcribe_vo.py`, `gen_vo.py` — alat sinkronisasi VO/subtitle
- `package.json`, `tsconfig.json`, `remotion.config.ts`, `src/`, `scripts/`

Untuk menjalankan: `npm install` lalu preview/render dengan Remotion (butuh `public/` berisi VO dan aset yang tidak ikut di sini).

## Cara pakai skill di Hermes

```bash
cd ~/.hermes/profiles/<profile>/skills
git clone <repo ini> hermes-video-skills
```

Lalu di chat: `load skill video-motion` (atau `konten-animasi-by-screenrecordid` untuk gaya cartoon-3d).

## Catatan

- Tidak ada API key atau data pribadi di repo ini; key dibaca dari environment variable.
- Video hasil akhir tidak disertakan; beberapa aset besar (VO, font, audio) juga tidak, lihat `napoleon-kelinci/`.
