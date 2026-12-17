# Stop-motion (claymation)

Gerak patah-patah 8-12 fps, bentuk bulat seperti plastisin, tepi sedikit tidak rata. Lucu, hangat, buatan tangan.

**Palet:** warna jenuh lembut seperti tanah liat (terakota, mint, kuning mentega, biru langit), latar tekstur kertas atau kain.
**Teknik:**
- Kuantisasi waktu: `const tq = Math.floor(t * 10) / 10` lalu hitung semua gerak dari `tq`. Hasilnya patah-patah tapi tetap deterministik.
- Getar tepi ("boil"): tiap langkah `tq`, geser posisi ±1,5 px dan rotasi ±0,6° dengan `rng(seed + Math.floor(t*10))`.
- Bentuk: `rect` dengan `rx` besar, lingkaran, atau path dengan titik diberi noise kecil. Tambah sorotan putih transparan di sudut atas-kiri untuk kesan plastisin.
- Tekstur sidik jari: `feTurbulence` statis (baseFrequency ~.04) sebagai overlay `mix-blend-mode: multiply` opasitas rendah.
**Gerak khas:** karakter melompat dengan squash and stretch (`scaleX/scaleY` berlawanan), anticipation sebelum bergerak, jeda diam 2-3 langkah.
**Jebakan:** jangan campur gerak halus dan patah-patah; semua elemen memakai `tq` yang sama (atau kelipatannya).

## Pengayaan
gerak patah-patah 12 langkah per detik (`Math.floor(t*12)/12`); bentuk gumpalan bergetar halus dengan `rng(seed + Math.floor(t*6))`. Permukaan diberi sidik jari dan bekas alat (garis lengkung tipis beropasitas rendah) dan siluet yang tidak rata. Benda muncul dengan squash dan stretch, pergi dengan jatuh atau digeser keluar layar. Panah berupa gulungan tanah liat, huruf dan angka ditekan ke tanah liat dan dibentuk ulang tiap berubah, yang salah diberi X merah yang ditempel disertai getar. Lapisan akhir vignette hangat; tanpa blur kedalaman.
