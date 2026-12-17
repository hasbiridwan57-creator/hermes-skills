# Style kustom (di luar daftar)

Dibaca hanya kalau pengguna meminta style yang tidak ada di `daftar-style.md`: dari deskripsi kata-kata (mis. "neo-brutalism", "blueprint teknik", "koran lama", "batik"), dari video atau gambar contoh, atau gabungan dua style.

1. **Baca contohnya kalau ada.** Video: ekstrak 12 frame jadi satu lembar grid dengan ffmpeg, lalu lihat gambarnya. Gambar: langsung dilihat.
2. **Susun spesifikasi singkat** (150-250 kata) dengan format file di `styles/`: slug pendek, penjelasan untuk pengguna (1-2 kalimat), palet (hex), bentuk/teknik di SVG/canvas, latar, tata letak tetap bila ada, gerak khas dan transisi, jebakan, berat render. Warna dan ikon disesuaikan dengan topik naskah, bukan disalin dari contoh.
3. **Konfirmasi** dalam 3-5 poin singkat (palet, bentuk, gerak, berat), digabung dengan pertanyaan Tahap 1 lain, lalu tunggu oke atau koreksi.
4. **Simpan**: `{"keputusan": {"style_animasi": "<slug>", "style_kustom": "<spesifikasi lengkap>"}}`. Di Tahap 3, spesifikasi ini menggantikan file `styles/`.
5. **Batas, sebut jujur dalam satu kalimat:** fotorealistis, model 3D detail, atau video asli tidak bisa dibuat di sini. Tawarkan versi stilisasi terdekat.
6. **Hak cipta:** boleh meniru nuansa umum (teknik, palet, ritme), tapi jangan menggambar tokoh, maskot, logo, atau karya spesifik milik studio, merek, atau seniman tertentu. Semua karakter dibuat sendiri.
