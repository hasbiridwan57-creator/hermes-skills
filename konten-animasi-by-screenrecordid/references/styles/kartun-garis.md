# Kartun garis (gambar tangan)

Kartun bergaris cokelat seperti digambar tangan: stickman kepala bulat putih, tubuh garis, ekspresi wajah kuat, nuansa krem-sepia hangat.

**Palet:** garis `#4a3223`, latar pasir/krem `#e9cfa3` `#dcc08f`, bayangan `#c9a876`, kepala putih `#fbf8f2`, aksen kecil (biru tetes keringat `#9fd3ea`, kayu `#8a5a35`). Cahaya jendela = poligon krem terang opasitas 0,35.

**Teknik:**
- Semua objek SVG dengan `stroke` garis 6-8 px, `stroke-linecap:round`, `stroke-linejoin:round`. Isi warna datar di bawah garis.
- Stickman: kepala = lingkaran putih bergaris, leher/badan/tangan/kaki = path garis (bukan rect). Telapak tangan boleh bentuk kecil berisi warna garis.
- **Garis hidup ("boil"):** titik-titik path diberi geser ±1,5 px dengan `rng(seed + Math.floor(t*8))`, dihitung ulang setiap 1/8 dtk. Bangun fungsi `wob(points, seed, t)` di `shared.js` yang mengembalikan string path.
- Tekstur latar: beberapa garis bergelombang tipis (opasitas 0,25) di dinding, statis.
- Ekspresi: alis, mata (setengah tertutup, melotot), mulut (path) diganti sesuai kata kunci narasi. Efek kecil: tetes keringat, garis gerak tangan, tanda seru.

**Gerak khas:** pose ke pose dengan sedikit overshoot (`ease.back`), tangan melambai rotasi dari bahu, gemetar kecil saat panik. Kamera diam, cukup zoom pelan 1 → 1,04.

**Jebakan:** garis harus konsisten tebalnya di semua objek. Jangan meniru karakter kartun terkenal; stickman dibuat netral.

**Berat render:** ringan.
