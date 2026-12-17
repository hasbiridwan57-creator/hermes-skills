# Voxel blok (dunia kubus)

Dunia dari kubus seragam bertekstur piksel, dilihat isometrik: tanah, pohon, rumah, dan karakter semuanya tersusun dari blok. Gaya generik dunia kubus; **jangan** memakai karakter, mob, tekstur, logo, atau antarmuka khas game tertentu.

**Palet:** rumput `#6dbb47` (atas) dengan sisi tanah `#8a5a35` `#6f4729`, batu `#9a9a9a`, kayu `#a0703f`, daun `#3f8f3a`, air `#3f7fd6`, langit `#8ecbff`. Tiap warna 3 tingkat (atas terang, kiri sedang, kanan gelap).

**Teknik:**
- Proyeksi isometrik di `shared.js`, semua kubus berukuran 1x1x1 (`ISO.s` sekitar 40-56):

```js
const ISO={s:48,ox:CFG.W/2,oy:CFG.H*0.42};
const iso=(x,y,z)=>[ISO.ox+(x-y)*ISO.s*0.866, ISO.oy+(x+y)*ISO.s*0.5-z*ISO.s];
const P=a=>a.map(p=>iso(...p).join(',')).join(' ');
function box(svg,x,y,z,w,d,t,c){ /* t=tinggi, c=[atas,kiri,kanan]; gambar urut x+y lalu z dari terkecil */
  const g=h('g',{},svg);
  h('polygon',{points:P([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+t],[x,y+d,z+t]]),fill:c[1]},g);
  h('polygon',{points:P([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+t],[x+w,y,z+t]]),fill:c[2]},g);
  h('polygon',{points:P([[x,y,z+t],[x+w,y,z+t],[x+w,y+d,z+t],[x,y+d,z+t]]),fill:c[0]},g);
  return g;}
```

- **Atur `ISO.s`, `ISO.ox`, `ISO.oy` di awal `setup` setiap adegan** yang memakai proyeksi, dan juga di awal `update` bila `update` memanggil `iso`. Jangan bergantung pada nilai dari adegan lain, karena urutan `setup` bisa berbeda saat cek still atau render.
- Tekstur piksel: definisikan sekali per warna sebuah `<pattern>` 8x8 berisi 4-6 kotak kecil sedikit lebih terang/gelap (posisi dari `rng(seed)`), lalu isi sisi kubus dengan `fill:url(#pola)`. Pola dibuat di `setup`, jangan per frame.
- Peta dunia ditulis sebagai array tinggi, misalnya `const MAP=["2221","2111"]`, lalu diubah jadi kubus. Ini membuat kode adegan pendek.
- Karakter blok: kepala kubus, badan balok, tangan dan kaki balok, semua lewat `box`. Wajah = 2-3 kotak piksel di sisi depan kepala.
- Teks layar: font `monospace` tebal dengan bayangan kotak 4 px tanpa blur.

**Gerak khas:** blok muncul satu per satu dari atas (z turun dengan `ease.bounce`, jeda 0,03 dtk per blok), karakter berjalan dengan ayunan tangan/kaki (rotasi grup ±25° dari sendi), kamera geser per blok.

**Jebakan:** batasi sekitar 150 kubus per adegan dan bangun di `setup`. Jangan membuat blok atau karakter yang mudah dikenali sebagai milik game tertentu.

**Berat render:** berat.
