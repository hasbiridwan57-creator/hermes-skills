# Avatar blok (mainan plastik)

Karakter berbadan kotak dengan kepala silinder, warna cerah mengilap seperti mainan plastik, di dunia sederhana yang ceria. Gaya generik avatar blok; **jangan** meniru avatar, logo, wajah, atau aset khas platform game tertentu.

**Palet:** warna cerah mengilap: oranye `#f08a24`, biru `#2f7fd1`, merah `#d8432f`, hijau `#4fae5a`, ungu `#8a5cc7`, putih `#f2f3f3`, abu lantai `#a3a2a5`. Kulit pakai beragam warna kulit manusia (`#f2c9a0`, `#d9a374`, `#a8714a`, `#6e4a32`). Latar langit cerah `#9fd6ff` atau ruangan warna polos.

**Hindari kombinasi default yang identik dengan avatar platform tertentu:** kepala kuning + badan biru + kaki hijau. Setiap karakter punya pakaian sendiri (kaus bergambar ikon, rompi, topi, tas) sesuai perannya di naskah.

**Karakter (SVG, tampak depan atau 3/4):**
- Kepala = rect sudut membulat (rx besar) dengan elips tipis di atas untuk kesan silinder.
- Badan = rect, lengan dan kaki = rect terpisah yang berputar dari sendi bahu/pinggul (`transform-origin` di sendi).
- Kilap plastik: satu rect putih opasitas 0,25-0,35 di sisi kiri atas tiap bagian. Bayangan bawah = elips gelap opasitas 0,2.
- Wajah sederhana: dua mata oval hitam + senyum path tipis. Ekspresi lewat bentuk mulut dan alis kecil.

**Dunia:** lantai blok besar, properti dari kotak dan silinder sederhana (rumah, pohon bola di atas balok). Untuk sudut 3/4, pakai proyeksi isometrik ini di `shared.js` (atur `ISO` di awal `setup` dan `update` tiap adegan):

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

**Gerak khas:** gerak kaku khas mainan: lengan berayun lurus (rotasi ±30°), lompat dengan squash kecil, berputar 90° patah. Teks layar besar tebal dengan outline gelap (`paint-order: stroke`).

**Jebakan:** jangan menggambar logo, ikon, atau wajah default yang identik dengan platform tertentu. Batasi 3-4 karakter per adegan.

**Berat render:** ringan-sedang.
