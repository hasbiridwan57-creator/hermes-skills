# Brief delegasi build (delta dari prosedur "Starting a new short" di SKILL.md)

- Tulis `BRIEF.md` di folder proyek: path skill (absolut), artefak yang sudah ada
  (SCRIPT.md, vo/, words.json), tugas per file, aturan keras (deterministik; `TEMP`/`TMP`
  ke `remotion-tmp/` dalam proyek; yang DIGANTI hanya layout/cerita/karakter — look values dipertahankan;
  timing dari `words.json`, reaksi 0–3 frame sebelum kata pemicunya), deliverable:
  typecheck lulus (`npx tsc --noEmit`) + stills frame kunci ke `out/<nama>/` + `REPORT.md` singkat.
- Kirim via bridge: `~/.hermes/bin/claude-code-telegram --dir <proyek> "$(cat <proyek>/BRIEF.md)"`, background + heartbeat; review stills sebelum render penuh.

Dependency prosedural proven untuk proyek Remotion baru dari nol:
`npm init -y` lalu `npm install remotion@4.0.529 @remotion/cli@4.0.529 react@19.2.0 react-dom@19.2.0 three@0.186.1 postprocessing@6`.
node_modules lama bisa tak terbaca bila tersangkut iCloud (`Unknown system error -11` saat require JSON) → install ulang di folder proyek lokal, jangan pakai ulang.

## Render di mesin ini

- **`--gl=angle` WAJIB.** Default (`swangle`) merender ~3 menit/frame → render penuh = ratusan jam. Dengan angle: ~90 frame / 14 dtk. Sertakan juga `--timeout=180000` (bundling pertama bisa lambat) dan `--concurrency=2`.
- **Props audio: bila `getInputProps().audio === "mix"`, file mix HARUS ada di `public/`** (`cp out/<nama>/mix.wav public/mix.wav`). Tanpa itu render gagal di tengah dengan `makeAssetDownloadError` yang tidak menyebut nama file. Salin dulu, render, lalu hapus lagi setelah selesai.
- **Stills timeout `delayRender() "Waiting for root component to load" was called but not cleared after 28000ms`** = bundling pertama lambat, bukan komponen rusak: ulangi dengan `--timeout=180000`; setelah bundle hangat, still berikutnya cepat.
- **Frame kunci dihitung dari `SHOTS`/tabel waktu, bukan ditebak.** Sebelum menyimpulkan "adegan salah", cek frame mana yang jatuh di shot mana (`story.ts`: `SHOTS` a..b); still di luar shot yang dimaksud mudah terbaca sebagai "brief tidak dipenuhi".

## Audit stills → perbaikan kecil kerjakan sendiri

- Setselah delegasi selesai, review stills sendiri (vision, atau crop + piksel bila vision timeout). Pola cacat yang berulang:
  - Ember/prop logam "melayang" di ceruk tanpa pengait → tambahkan pengait/rantai besi dari kunci lengkung.
  - Ember di sumur tidak tersambung ke apa pun → gambar tali dari balok atas sampai ember, posisikan ember DI ATAS bibir sumur (di bawahnya tertutup dinding sumur), dan tebalkan tali (12 px di kartu kecil) sampai terbaca di crop.
- **Prop yang digambar builder FRONT belum tentu muncul di builder SIDE.** Contoh nyata: prop `lewis` hanya menggerakkan lengan di `bodyFront`; `bodySide` menggambar senapan generik. Perbaiki di sumbernya: teruskan prop ke `SideOpts` di `person()` dan gambar bentuk propnya yang sesungguhnya di `bodySide`.
- **Urutan gambar menentukan ketrbacaan.** Senjata yang digambar sebelum kepala/hati akan tertutup topi. Gambar prop penting (senjata) di akhir fungsi, setelah wajah/hati.
- **Kamera sangat dekat memotong subjek.** Jika subjek (truk, bangunan) terpotong jadi "slab", hitung ulang jarak dari ukuran bounding objek: subjek setinggi ~3 m butuh 8–10 m dengan fov 38–48. Untuk memeriksa posisi kamera tanpa render, esbuild satu file probe kecil yang meng-import `camAt` dari story.ts lalu jalankan dengan node.
- **Karakter kaku = tidak ada idle.** Mode `stand` sering hanya punya blink. Beri `bob` bernapas untuk `stand` (`mode === "stand" ? 0.006*tall*cos(phase)`), teruskan `phase` dari waktu (`idlePhase(t, i)`), dan beri ayunan lengan kecil. Emu/hewan diam juga: kepala/leher sway + kaki bergeser sedikit saat `run = 0`. Verifikasi gerak dengan pixel diff antar frame di AREA KARAKTER (bukan seluruh frame): mean abs diff > ~1 = hidup.
- **Kerumunan "penyerbu" tak terlihat walau kodenya benar.** Tiga penyebab, cek berurutan: (1) kamera menunjuk ke muka karakter sehingga objek setinggi kaki jatuh di LUAR frame bawah — hitung sudut vertikal objek vs setengah FOV dari `camAt` (probe esbuild); (2) kerumunan di belakang subjek tertutup badannya — taruh di ANTARA kamera dan subjek (z lebih dekat ke lensa); (3) skala tetap kecil (0,6–0,7) membuat 16 ekor terbaca seperti satu kelinci jauh — beri skala dari kedalaman (`near = 1 - dist/8`, skala 0,75–2,2). Verifikasi akhir dengan crop + hitung piksel terang atau vision pada gambar yang diperkecil.
