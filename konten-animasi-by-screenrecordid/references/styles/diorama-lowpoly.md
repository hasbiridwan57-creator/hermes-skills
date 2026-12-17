# Diorama low-poly (isometrik)

Miniatur bersegi dilihat dari atas miring, seperti maket: pohon kotak, jalan, kendaraan, cahaya hangat, tepi frame buram ala tilt-shift. Ini **pendekatan 2,5D**, bukan render 3D: pencahayaan dan bayangan dipalsukan dengan tiga tingkat terang per sisi.

**Palet:** rumput `#c9c25a` `#a8a548`, pohon `#3f8a55` `#2f6b43` `#235236`, jalan `#8d9092` dengan marka putih, kayu `#8a5a35`, aksen kendaraan `#d4572f`, langit/kabut hangat. Setiap warna punya 3 versi: atas (terang), kiri (sedang), kanan (gelap).

**Proyeksi (taruh di `shared.js`):**
```js
const ISO={s:46,ox:CFG.W/2,oy:CFG.H*0.42};
const iso=(x,y,z)=>[ISO.ox+(x-y)*ISO.s*0.866, ISO.oy+(x+y)*ISO.s*0.5-z*ISO.s];
const P=a=>a.map(p=>iso(...p).join(',')).join(' ');
function box(svg,x,y,z,w,d,t,c){ /* t=tinggi, c=[atas,kiri,kanan] */
  const g=h('g',{},svg);
  h('polygon',{points:P([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+t],[x,y+d,z+t]]),fill:c[1]},g);
  h('polygon',{points:P([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+t],[x+w,y,z+t]]),fill:c[2]},g);
  h('polygon',{points:P([[x,y,z+t],[x+w,y,z+t],[x+w,y+d,z+t],[x,y+d,z+t]]),fill:c[0]},g);
  return g;}
```
- **Atur `ISO.s`, `ISO.ox`, `ISO.oy` di awal `setup` setiap adegan** yang memakai proyeksi, dan juga di awal `update` bila `update` memanggil `iso`. Jangan bergantung pada nilai dari adegan lain, karena urutan `setup` bisa berbeda saat cek still atau render.
- Urutan gambar: urutkan kotak dari `x+y` terkecil ke terbesar, lalu `z` (yang jauh dan rendah dulu).
- Tanah harus **memenuhi frame** (perluas petak sampai keluar tepi stage), jangan berupa pulau melayang kecuali memang diminta.
- Pohon = 2-3 kotak hijau bertumpuk di atas batang kecil. Kendaraan = 2 kotak + 4 kotak roda gelap.
- Bayangan = poligon gelap opasitas 0,25 di tanah, digeser ke kanan bawah.
- Tilt-shift: buram asli (`backdrop-filter`) tidak andal saat render, jadi pakai **dua pita gradasi kabut** di tepi atas dan bawah stage (opasitas 0 di tengah → 0,35 di tepi) sebagai pengganti.
- Lampu kendaraan: lingkaran kuning opasitas rendah + `mix-blend-mode: screen`.

**Gerak khas:** kendaraan bergerak sepanjang sumbu x atau y (posisi = fungsi `t`, lalu `iso`), kamera geser pelan dengan mengubah `ISO.ox`/`ISO.oy` per adegan, pohon bergoyang kecil (skew), awan bayangan lewat pelan.

**Jebakan:** jumlah kotak cepat membengkak. Batasi sekitar 120 kotak per adegan, bangun semuanya di `setup`, dan di `update` hanya menggerakkan grup (transform), bukan membangun ulang poligon.

**Berat render:** berat. Sebut sekali ke pengguna bahwa style ini lebih boros kuota dan render lebih lama.
