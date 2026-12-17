# papan-tulis
**Palet:** papan `#fbfbf8`, spidol `#1b1b1b`, 1-2 aksen (`#e4572e`, `#2e86de`).
**Teknik:** semua gambar berupa path SVG ber-stroke bulat 5-7 px yang tergambar lewat `stroke-dasharray`/`stroke-dashoffset` dari `prog`; panjang path dihitung di `setup`. Urutan mengajar: gambar, lalu label, lalu panah. Isian warna berupa arsir garis miring yang di-clip, muncul setelah garis selesai. Teks bergaya tulisan tangan (`"Comic Sans MS","Segoe Print",cursive`) muncul per huruf lewat clip lebar.
**Gerak khas:** kamera bergeser ke bagian papan yang masih kosong di tiap pergantian adegan (translate grup dunia).
**Cara menjelaskan:** Kamera geser ke papan kosong; lingkaran aksen untuk tekanan.
**Jebakan:** jangan memunculkan gambar dengan fade; paling banyak 5 gambar per adegan.
**Berat render:** ringan.
