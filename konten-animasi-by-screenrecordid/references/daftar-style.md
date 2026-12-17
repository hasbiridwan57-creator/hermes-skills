# Daftar style animasi

Kolom **Penjelasan** ditampilkan ke pengguna apa adanya. Kolom **Berat** untuk pertimbangan Claude: style berat butuh kode lebih panjang (lebih boros kuota) dan render MP4 lebih lama.

| No | Style | Penjelasan untuk pengguna | Berat |
|---|---|---|---|
| 1 | flat-kartun | Kartun datar warna lembut dengan karakter kepala besar berbentuk kurva (tanpa sudut lurus) dan pose luwes, seperti video explainer edukasi. Cocok untuk penjelasan santai. | ringan |
| 2 | kartun-garis | Gambar tangan bergaris cokelat dengan karakter stickman yang ekspresif. Cocok untuk cerita dan humor. | ringan |
| 3 | papercut | Lapisan kertas guntingan bertumpuk dengan bayangan. Terasa hangat, cocok untuk dongeng, budaya, dan satwa. | ringan |
| 4 | origami | Dunia dari kertas lipat bersegi dengan sisi terang-gelap. Tenang dan elegan, cocok untuk alam dan lingkungan. | ringan-sedang |
| 5 | stop-motion | Seperti boneka plastisin yang digerakkan patah-patah. Lucu dan terasa buatan tangan. | sedang |
| 6 | diorama-lowpoly | Miniatur bersegi dari sudut atas, seperti maket. Cocok untuk lokasi, perjalanan, dan peta. | berat |
| 7 | voxel-blok | Dunia dari kubus-kubus kecil bertekstur piksel. Seru untuk anak muda dan topik game. | berat |
| 8 | avatar-blok | Karakter berbadan kotak dengan warna cerah seperti mainan plastik. Ceria, cocok untuk penonton muda. | ringan-sedang |
| 9 | pixel-art | Gambar piksel ala game jadul. Nostalgia dan humor. | ringan |
| 10 | synthwave | Neon ungu-magenta ala 80-an dengan grid menuju horizon. Cocok untuk teknologi dan musik. | sedang |
| 11 | glitch-crt | Layar TV tabung yang rusak dan berkedip. Cocok untuk teknologi, misteri, dan siber. | sedang |
| 12 | liquid | Gumpalan cairan yang menyatu dan memisah. Abstrak, cocok untuk kesehatan dan topik kreatif. | sedang |
| 13 | kinetic-typography | Kata-kata besar yang muncul mengikuti suara. Cocok untuk kutipan, pengumuman, dan naskah padat. | ringan |
| 14 | ikon-offset | Ikon datar bergaris tebal dengan bayangan solid di kertas berpetak, satu warna utama, caption per kata. Tegas seperti panduan darurat atau infografik berita. | ringan |
| 15 | papan-tulis | Spidol hitam di papan putih, gambar dan panah tergambar sendiri sesuai urutan penjelasan. Cocok untuk pelatihan, konsep, dan langkah demi langkah. | ringan |
| 16 | grafik-data | Grafik editorial yang bergerak: batang berurutan, garis waktu, penghitung angka. Cocok kalau angkanya adalah ceritanya. | ringan-sedang |
| 17 | swiss-grid | Merah, biru, kuning, hitam di atas grid yang terlihat, dengan angka raksasa dan bentuk geometris. Cocok untuk prinsip, kerangka, dan perbandingan. | ringan |
| 18 | terminal-kode | Jendela editor dan terminal gelap dengan kode yang terketik sendiri. Cocok untuk topik AI, koding, dan perangkat lunak. | ringan |
| 19 | siluet | Bentuk gelap orang dan tempat di depan langit fajar, senja, atau malam, dengan satu cahaya aksen. Cocok untuk cerita yang menyentuh, sejarah, dan alam. | ringan-sedang |
| 20 | matematika | Goresan biru, kuning, dan teal di latar gelap: rumus tersusun sepotong demi sepotong dan kurva tergambar sendiri. Cocok untuk matematika, fisika, dan statistik. | ringan-sedang |
| 21 | kolase-dokumenter | Meja penuh potongan kertas, kliping, dan stabilo, kamera mendekat ke bukti. Cocok untuk isu terkini, sejarah, dan "kenapa ini terjadi". | sedang |
| 22 | peta-perjalanan | Peta bergaya dengan rute yang tergambar, pin berdenyut, dan kamera terbang antar lokasi. Cocok untuk geografi, sebaran, dan perjalanan. | sedang |
| 23 | panel-komik | Garis hitam tebal, warna cerah, arsir titik, balon bicara, dan kata bunyi. Cocok untuk cerita bertokoh dan sebelum-sesudah. | sedang |
| 24 | isometrik-garis | Gambar teknik isometrik bergaris terang di latar gelap, tergambar garis demi garis lalu bagiannya bergerak. Cocok untuk sistem, alur, dan logistik. | sedang |
| 25 | siaran-retro | Grafis TV 80-90an: judul krom, panel timbul, teks berjalan, dilihat lewat layar tabung. Cocok untuk nostalgia, sejarah teknologi, dan budaya. | sedang |
| 26 | flat-sains | Bentuk gemuk tanpa garis tepi dengan gradasi kaya dan cahaya lembut di latar luar angkasa, dengan tokoh bulat bermata besar. Cocok untuk sains pop dan "cara kerja". | sedang |
| 27 | memphis | Pastel bertabrakan dengan warna primer, garis hitam tebal, bayangan keras, coretan zigzag dan konfeti ala desain 80-an. Cocok untuk listicle dan konten ceria. | ringan-sedang |
| 28 | isometrik-pastel | Maket isometrik berwarna pastel dengan satu aksen koral dan orang-orang kecil, ditelusuri kamera dari ujung ke ujung. Cocok untuk alur proses dan sistem. | sedang |
| 29 | manga | Halaman manga hitam-putih: panel miring, garis fokus, screentone, kata bunyi. Cocok untuk cerita dramatis dan mitos vs fakta. | sedang |

Spesifikasi tiap style ada di `styles/<style>.md`.

## Cara menawarkan (Tahap 1)

1. **Sebelum** memanggil alat pertanyaan, tulis di chat daftar bernomor 1-29: nama style dan penjelasannya. Style berat diberi tanda **(berat)** di belakang namanya. Tandai 3 rekomendasi dengan ⭐ dan setengah kalimat alasan dari materi; bintang tidak pernah jatuh pada style berat. Akhiri dengan: "Atau style lain di luar daftar: jelaskan dengan kata-kata, atau kirim contoh video/gambar." Daftar ditulis di chat, bukan di dalam alat pertanyaan, karena teks panjang di sana bisa terpotong.
2. Pertanyaan style di alat pertanyaan berisi 3 rekomendasi sebagai pilihan yang bisa diklik, dengan teks: "Pilih style (rekomendasi di bawah), atau ketik nama/nomor style lain dari daftar di atas, atau jelaskan style sendiri." Kalau alat pertanyaan tidak ada, minta balasan berupa nomor, nama, atau deskripsi.
3. Jawaban ejaan bebas atau nomor dicocokkan ke style terdekat ("low poly" → diorama-lowpoly, "kinetik" → kinetic-typography). "clay" atau "plastisin" → stop-motion; "wayang" → siluet varian wayang; "pop-art" → panel-komik varian pop-art; "grafik koran" → grafik-data varian koran. Tidak cocok dengan mana pun → style kustom (`style-kustom.md`).
4. Pengguna memilih style berat: sebut sekali dalam satu kalimat bahwa kodenya lebih panjang dan render lebih lama (Tahap 3 bisa perlu 2 chat), sebut padanan ringannya (diorama-lowpoly → origami, voxel-blok → pixel-art), lalu lanjut bila tetap mau.
5. Permintaan 3D sungguhan atau gaya yang sangat berat (cat air, sketsa pensil, partikel, kaca): jelaskan dalam satu kalimat bahwa versi hemat ini tidak memuatnya karena boros kuota, lalu tawarkan yang terdekat (3D → diorama-lowpoly atau isometrik-pastel, cat air → papercut, sketsa pensil → papan-tulis, partikel → kinetic-typography, kaca → liquid). Kalau pengguna tetap mau, perlakukan sebagai style kustom bertanda berat.

## Pasangan rekomendasi

| Jenis | Style |
|---|---|
| Sains pop | flat-kartun, flat-sains, papercut, origami, papan-tulis, matematika |
| Storytelling | kartun-garis, papercut, stop-motion, siluet, panel-komik, kolase-dokumenter, manga |
| Listicle | kinetic-typography, ikon-offset, swiss-grid, memphis, grafik-data |
| Mitos vs fakta | kartun-garis, kinetic-typography, ikon-offset, papan-tulis, panel-komik, manga |
| Berita singkat | ikon-offset, kinetic-typography, grafik-data, peta-perjalanan, kolase-dokumenter |

Topik bisa menggeser pilihan: alam dan satwa → origami, papercut, siluet; angka dan statistik → grafik-data; lokasi dan sebaran → peta-perjalanan; teknologi dan AI → terminal-kode, synthwave, glitch-crt; proses dan sistem → isometrik-pastel, isometrik-garis; sejarah → kolase-dokumenter, siluet, siaran-retro; krisis atau layanan publik → ikon-offset; penonton muda atau game → avatar-blok, pixel-art. Keputusan tetap di pengguna.
