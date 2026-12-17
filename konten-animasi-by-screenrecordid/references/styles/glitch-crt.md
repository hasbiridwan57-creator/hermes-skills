# Glitch / CRT

Layar tabung rusak: warna terpisah, garis scan, potongan layar bergeser. Teknologi, thriller, siber.

**Palet:** latar hampir hitam, teks putih, kanal merah `#ff004d` dan cyan `#00f0ff` untuk pemisahan warna.
**Teknik:**
- RGB split: tiga salinan elemen/teks (merah, hijau, biru) dengan `mix-blend-mode: screen`, offset horizontal `±(2..12)px` yang membesar saat glitch.
- Glitch terjadi pada waktu tertentu, deterministik: `const burst = rng(Math.floor(t*12))() > .92`. Di luar burst, layar stabil.
- Irisan layar: beberapa `div` dengan `clip-path: inset(a% 0 b% 0)` bergeser horizontal saat burst.
- Overlay statis: scanline (`repeating-linear-gradient`), vignette radial, noise ringan dari canvas yang digambar dengan `rng(frame)`.
**Gerak khas:** teks masuk dengan "terketik" per huruf lalu glitch singkat; layar berkedip kecil di awal adegan.
**Jebakan:** glitch berlebihan menyulitkan membaca. Pastikan teks penting stabil minimal 70% waktu.
