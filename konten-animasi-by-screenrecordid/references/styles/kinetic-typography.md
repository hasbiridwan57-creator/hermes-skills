# Kinetic typography

Kata-kata menjadi visual utama, muncul tepat mengikuti ucapan. Cocok untuk naskah padat, kutipan, pengumuman.

**Palet:** latar polos satu warna per adegan (kontras tinggi), teks 1-2 warna, satu warna aksen untuk kata kunci.
**Teknik:**
- Pecah narasi jadi kata dengan waktu mulai dari timestamp voice over (lihat `voiceover-sync.md`). Tiap kata punya `at` (detik lokal adegan).
- Tiap kata: `<span>` absolut atau alur flex; muncul dengan `ease.back` 0,25-0,35 dtk (naik 40 px, skala .8 -> 1, opasitas 0 -> 1).
- Ukuran mengikuti penekanan: kata kunci 1,6-2x lebih besar, kata sambung kecil. Maksimal 3-5 kata di layar bersamaan; kata lama bergeser naik atau memudar.
- Font tebal dari font stack sistem (mis. `Impact, "Arial Black", system-ui` dengan `font-weight: 900`), `letter-spacing` rapat untuk judul.
**Gerak khas:** kata kunci mendarat dengan bounce kecil, adegan berganti dengan geser atau wipe warna.
**Jebakan:** teks harus tetap terbaca. Setiap kata tampil minimal 0,4 dtk dan berada di dalam area aman.
