# Liquid (metaball)

Gumpalan yang menyatu dan terpisah seperti cairan. Abstrak, organik, kreatif, kesehatan.

**Palet:** 2-3 warna yang dekat (mis. koral, magenta, oranye) di atas latar gelap atau krem. Satu warna aksen kecil.
**Teknik:**
- Filter gooey SVG pada grup lingkaran: `feGaussianBlur stdDeviation≈18` lalu `feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"`.
- Posisi lingkaran dari jumlah sinus: `x = cx + A*Math.sin(t*f + fase)` (fase dari `rng`). Tidak ada akumulasi.
- Untuk teks: letakkan teks di luar grup yang terkena filter.
**Gerak khas:** gumpalan tumbuh dari satu titik (`r` naik), pecah jadi beberapa, lalu menyatu membentuk bentuk (lingkaran, hati, ikon sederhana).
**Jebakan:** filter blur besar mahal. Gunakan satu filter pada satu grup, bukan per lingkaran, dan batasi jumlah lingkaran (<= 14).
