# Brief: cartoon-3d-short "Napoleon vs Kelinci" (1807) — Bahasa Indonesia, standar animasi tinggi

Kerja di direktori: /Users/hasbi/Documents/remotion-videos/NAPOLEON-KELINCI
Bahasa kerja: Indonesia. Jangan tanya izin — kerjakan.

## Konteks
Adaptasi ketiga dari mesin cartoon-3d (proyek sebelumnya: EMU-WAR, PERANG-EMBER). Kode Perang Ember disalin ke src/videos/kelinci/ lalu diubah. Skill rujukan: ~/.hermes/profiles/claude-code/skills/konten-animasi-by-screenrecordid/repos/cartoon-3d/SKILL.md (look values bridge, gotchas). Gaya: "2D characters in a colourful 3D world" (karakter bean-head Canvas2D + ink plum di dunia 3D painted ink lines, langit jenuh, kamera meluncur, DOF).

## STANDAR TINGGI (permintaan user eksplisit)
User minta "animasi lebih baik, orangnya bergerak, visual jelas, seperti animasi profesional". Terjemahan konkret yang WAJIB:
1. **Setiap kalimat VO punya visual sendiri** (24-28 shot untuk 13 paragraf). Tidak ada shot yang cuma subtitle di atas frame kosong.
2. **Karakter beraksi, bukan idle saja.** Napoleon: tertawa, panik, mundur, menembak-membidik gagal, lari ke kereta, duduk terhuyung di kereta. Kelinci: melompat berlari, menyerbu, memanjat kaki, mengunyah kancing, mengejar kereta, naik ke kereta. Setiap pose adalah fungsi murni t/frame.
3. **Tidak ada frame statis**: setiap shot 3186+ frame bergerak (verifikasi dengan pixel diff antar frame 0.4s, ambang ±1.0 di area karakter).
4. **Visual jelas**: subjek utama selalu di tengah 3 m sumbu kamera pada jarak yang dihitung (framing helper), tidak terpotong tepi, tidak tertutup elemen lain.
5. Napoleon harus mudah dikenali: topi bicorne khas, mantel militer, ekspresi yang berbeda-beda (bukan satu wajah datar).

## Artefak yang sudah ada (baca dulu)
- SCRIPT.md — naskah final + fakta + sumber (jangan ubah teksnya, sudah di-ACC).
- vo/teks-vo.txt — 13 paragraf VO.
- vo/vo.mp3 + public/vo.mp3 — VO final Bahasa Indonesia (142 dtk, 24kHz, loudnorm -16), SUDAH dibaca 13 paragraf.
- src/videos/kelinci/words.json — 248 kata, teks naskah asli dengan timing selaras transkrip. Pakai untuk timing semua shot/reaksi.
- src/videos/kelinci/part_bounds.json — batas 13 paragraf VO (start/end detik).
- vo/vo_norm_16k.wav, vo/words.json (transkrip mentah), align_words.py, gen_vo.py, transcribe_vo.py — alat; jangan diubah.

## Inti cerita per paragraf
1. Hook: 1807, Napoleon orang terkuat di Eropa, kalah dari kelinci. Bukan dari Rusia.
2. Baru menang perang & damai dengan Rusia; ingin merayakan; perintah perburuan kelinci dekat Paris.
3. Tugas jatuh ke kepala staf Berthier; ia membeli ratusan kelinci dari petani (ada yang bilang 3000).
4. Berthier beli kelinci PELIHARAAN, bukan liar; sudah terbiasa manusia; dan belum diberi makan hari itu.
5. Kandang dibuka; Napoleon angkat senapan siap menembak; kelinci justru lari ke arahnya.
6. Mereka mengira Napoleon datang membawa makan malam.
7. Awalnya semua tertawa; lalu kelinci memanjat kakinya, mengunyah kancing, menggerogoti sepatu bot.
8. Napoleon coba arahkan senjata: tidak bisa, terlalu banyak & terlalu dekat.
9. Untungnya Napoleon punya kereta kencana. Sayangnya, kelinci ikut mengejar ke dalam kereta. (golden light untuk luckily/unluckily)
10. Mereka terbelah dua sayap seperti mengapit musuh; kutipan jenderal: menyerang dari belakang, menumpuk di antara kakinya, memaksa sang penakluk mundur.
11. Analogi: kucing tetangga saat kamu buka plastik makanan; kelinci bukan menyerang, cuma mengira Napoleon pelayan makan malam.
12. Kutipan sejarawan David Chandler: strategi Napoleon lebih baik dari sebagian besar jenderalnya.
13. Twist: Napoleon menaklukkan Eropa, tapi di lapangan dekat Paris dipaksa naik kereta oleh mahluk 2 kilo.

## Tugas
1. **Setup**: sudah ada src/index.ts, src/Root.tsx (Composition "KelinciShort"), remotion.config.ts, tsconfig.json, package.json + node_modules. Jangan install ulang.
2. **Dunia baru**: ganti dunia Italia abad pertengahan dengan Prancis/Napoleonic era: lapangan pedesaan dekat Paris, kandang/trap kelinci (keranjang anyaman besar), kereta kencana Napoleon (velvet, roda besar, kuda), tenda/tenda pesta, pohon-pohon, langit. Pertahankan look values (lights day/golden, ink, post chain, DOF, kamera grammar).
3. **Karakter baru di toon.ts**: (a) Napoleon (bicorne khas, mantel, topi beda dari yang lain, ekspresif), (b) pembantu/jenderal/pria bangsawan bertopi, (c) kelinci yang BERANIMASI (lompat: body squash-stretch, telinga jatuh-bangun, kaki depan-belakang berlari, saat memanjat: menempel di kaki), (d) kereta + kuda (profil samping, roda berputar).
4. **Shot list**: 24-28 shot mengikuti 13 paragraf; setiap shot punya aksi jelas dari daftar di atas. Gunakan framing helper yang sudah ada di story.ts (posisi subjek dihitung dari look target).
5. **Animasi karakter**: semua karakter berdiri punya idle (breath, arm sway, blink); Napoleon dan kelinci punya pose aksi per shot. Gunakan `phase` dari t yang presisi (q()).
6. **Subtitle**: Captions.tsx sudah ada, baca words.json baru, zona aman y1430-1560, jangan menutupi subjek.
7. **Audio**: out/kelinci/mix.wav: skor orisinal abad 19 (harpsichord/string pluck, timpani ringan, horn), SFX tonal (langkah kereta, kuda, kelinci thump, kancing berderak, pintu kandang, terompet). Stem music/sfx/voice terpisah. Musik +3dB relatif SFX, SFX -6dB relatif musik, VO utuh. Master ~-15 LUFS, peak <0.9. Verifikasi loudnorm sendiri.
8. **QA WAJIB sebelum selesai**:
   - typecheck `npx tsc --noEmit` lulus.
   - pixel-diff: render 2 frame berjarak 0.4s per shot (scale 0.5) dan hitung mean abs diff di area karakter; laporkan shot yang <1.0 dan perbaiki.
   - stills frame kunci tiap paragraf ke out/kelinci/.
9. **Laporan**: REPORT.md singkat (yang berubah, file, typecheck, hasil pixel-diff per shot, path stills, masalah).

## Aturan keras
- Deterministik: semua gerak fungsi t/frame. Nol Math.random/Date/performance.now/rAF di render path.
- Render pakai TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp, `--gl=angle` (WAJIB), `--timeout=180000`.
- Jangan sentuh file di luar direktori proyek kecuali baca skill/referensi.
- Jangan commit/push. Jangan render video penuh (hanya stills + pixel diff); render penuh dilakukan orkestrator.
- public/ hanya berisi vo.mp3 (mix.wav disalin orkestrator saat render akhir).
