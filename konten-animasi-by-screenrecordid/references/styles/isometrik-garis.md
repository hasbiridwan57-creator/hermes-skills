# isometrik-garis
**Palet:** latar `#0f1720`, garis `#7dd3fc` 2-3 px, aksen `#fbbf24`.
**Teknik:** SVG 2D dengan proyeksi manual `iso(x,y,z) = [(x-y)*0.866, (x+y)*0.5 - z]`. Bangunan dan mesin berupa kotak iso dari tiga sisi path, tanpa isi atau dengan isi sangat tipis, tergambar garis demi garis lewat dashoffset.
**Gerak khas:** setelah tergambar, bagiannya hidup: paket menyusuri rute, kendaraan berjalan, bilah progres terisi.
**Cara menjelaskan:** Digambar dulu, baru alirannya bergerak.
**Jebakan:** satu sudut proyeksi untuk semua objek; urutan gambar dari belakang ke depan; label HTML tetap datar.
**Berat render:** sedang.
