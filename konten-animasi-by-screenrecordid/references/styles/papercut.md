# Papercut

Lapisan kertas bertumpuk, tiap lapisan punya bayangan jatuh sehingga terlihat ada jarak. Hangat, taktil, cocok untuk dongeng, edukasi, budaya.

**Palet:** 5-7 warna datar yang harmonis (mis. krem, jingga, merah bata, ungu tua, indigo). Tanpa gradasi pada lapisan. Latar langit satu warna.
**Teknik:**
- Tiap lapisan = satu `<path>` atau grup SVG dengan `filter: drop-shadow(0 8px 6px rgba(40,10,30,.35))`. Bayangan makin besar untuk lapisan lebih depan.
- Tepi bergerigi atau gelombang dibuat dari polygon dengan titik kasar, bukan kurva halus.
- Parallax kamera: tiap lapisan bergeser `-cam * kedalaman` dengan `cam` dari `t` (mis. `Math.sin(t*.4)` atau pan lambat linear).
- Elemen hidup: awan melayang `sin`, pohon bergoyang rotasi kecil (±1,5°), burung mengepak `scaleY`.
- Teks: huruf tebal dengan bayangan jatuh yang sama, seolah kertas gunting.
**Gerak khas:** masuk dengan geser dari bawah plus sedikit overshoot (`ease.back`), jangan memudar. Lapisan muncul berurutan dari belakang ke depan (jeda 0,1-0,15 dtk).
**Jebakan:** terlalu banyak `drop-shadow` pada elemen kecil memperlambat render. Pasang pada grup lapisan.

## Pengayaan
tiap lembar punya tepi terang 1-2 px (inti kertas) dan bayangan jatuh ke lembar di belakangnya. Tepi guntingan berupa segmen lurus pendek yang sedikit goyang, bukan kurva mulus; tepi sobek memperlihatkan inti putih berserat. Susun sebagai satu diorama panjang yang disusuri kamera dari stasiun ke stasiun dengan parallax (0,3 jauh, 0,6 tengah, 1 utama, 1,25 depan). Elemen yang dijatuhkan melewati posisinya lalu mengendap, dan bayangannya terangkat selama masih di udara. Panah berupa strip kertas yang tumbuh, label berupa tag kertas, angka berupa ubin digit yang ditukar, tekanan berupa cincin atau sunburst kertas yang muncul di belakang. Serat kertas dibuat sekali.
