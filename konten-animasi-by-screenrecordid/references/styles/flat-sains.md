# flat-sains
**Palet:** langit `#090b2c` ke `#18134f` ke `#3a1a6c`; objek teal, jingga, kuning `#ffd23f`, merah muda `#ff5d8f`, hijau `#38e08e`, cyan `#56e8ff`.
**Teknik:** canvas 2D, semua bentuk tanpa garis tepi. Bentuk dasar "bola": gradasi linear tiga warna dari arah cahaya kiri-atas, dua bayangan sabit datar bertingkat di sisi gelap, satu sabit sorot tipis di sisi terang. Cahaya radial lembut di belakang objek penting. Latar: gradasi, 2-3 cahaya nebula, bintang berkelip (posisi dari `rng`, kelip dari sinus) dengan parallax. Label berupa pil putih membulat berbayangan, panah berupa kurva titik-titik berkepala, teks sans tebal membulat (`"Nunito","Arial Rounded MT Bold",system-ui`) dengan bayangan geser gelap. Tokoh bulat bermata putih besar yang berkedip.
**Lapisan akhir:** butir halus mode `overlay`, opasitas sekitar 0,1, dari tile noise 256 px yang dibuat sekali dan digeser tiap 1/24 detik.
**Gerak khas:** masuk dengan pantulan lembut, mengambang pelan, cahaya berdenyut.
**Cara menjelaskan:** kamera berpindah lewat skala (mundur sampai benda menjadi titik, atau menyelam ke dalam benda); benda besar melintas di depan sebagai wipe; angka besar membulat.
**Jebakan:** jangan menambah garis tepi; paling banyak sekitar 600 bintang; tokoh dibuat sendiri.
**Berat render:** sedang.
