# Flat kartun (explainer)

Kartun vektor datar ala video explainer edukasi: karakter kepala besar, mata titik, tanpa garis tepi, warna lembut. **Tidak ada bentuk kaku di style ini** - semua kontur tubuh dan properti dibangun dari kurva (`C`/`Q` pada path) atau kapsul `stroke-linecap:round`. Dilarang memakai `rect`, `polygon`, atau segmen `L` lurus untuk tubuh, kepala, rambut, tangan, kaki, maupun properti organik. Kedalaman dari latar dan objek depan yang buram.

**Palet:** latar abu-biru lembut `#8e9ba5` / `#b9c3c9`, lantai `#c9cfd2`, kulit `#f6dcbc`, rambut `#2b2b2b`, aksen jenuh sedang (teal `#5cc3c8`, merah bata `#c2452d`, kuning `#e6c24a`). Tanpa gradasi pada objek. Warna bayangan tiap bagian = warna aslinya dikalikan 0,82 (fungsi `gelap()` di bawah), bukan abu-abu atau hitam.

## Proporsi (wajib, satuan lokal)

Karakter digambar di ruang lokal setinggi **100 unit**, `x=0` di tengah badan, **kaki menyentuh `y=100`**. Pemanggil menempatkan titik tanam di garis lantai, lalu `scale(s)`. Jangan mengarang koordinat baru tiap adegan.

| Bagian | Angka |
|---|---|
| Kepala | tinggi 31, lebar 28, pusat `y=17` (bentuk telur: lebih lebar di bawah) |
| Leher | `y=28-34`, lebar 8 |
| Bahu | `y=37`, lebar 17 |
| Pinggul | `y=66`, lebar 22 (badan melebar ke bawah, bentuk buah pir) |
| Lengan | pangkal `(±8, 38)`, telapak `(±14, 59)` |
| Kaki | pangkal `(±5,5, 64)`, tumit `y=95`, telapak membelok ke `x=±11` |
| Mata | lingkaran `r=2,3` di `(±5, 19)` |

## Fungsi `karakter()` (salin ke `shared.js`, jangan tulis ulang tiap adegan)

```js
const gelap=(c,k=.82)=>{const n=parseInt(c.slice(1),16);const r=Math.round((n>>16)*k),g=Math.round((n>>8&255)*k),b=Math.round((n&255)*k);return '#'+((r<<16|g<<8|b)|0).toString(16).padStart(6,'0');};

// tinggi 100 unit, kaki di y=0 relatif titik tanam (x,y)
function karakter(parent,o={}){
  const {x=0,y=0,s=1,flip=1,baju='#5cc3c8',celana='#c2452d',kulit='#f6dcbc',rambut='#2b2b2b',
         condong=0,miring=0,lenganKi=0,lenganKa=0,langkah=0,bayangan=true}=o;
  const bajuB=gelap(baju),celanaB=gelap(celana),kulitB=gelap(kulit,.9);
  const g=h('g',{transform:`translate(${x},${y}) scale(${s*flip},${s}) translate(0,-100)`},parent);
  if(bayangan) h('ellipse',{cx:0,cy:99,rx:17,ry:3.5,fill:'#000',opacity:.13},g);
  const kaki=h('g',{},g);
  const tungkai=(sx,rot,warna)=>{const k=h('g',{transform:`rotate(${rot} ${sx*5.5} 64)`},kaki);
    h('path',{d:`M ${sx*5.5},64 C ${sx*7.5},75 ${sx*7.5},86 ${sx*6.5},95`,fill:'none',stroke:warna,'stroke-width':9,'stroke-linecap':'round'},k);
    h('path',{d:`M ${sx*6.5},96 C ${sx*9.5},96 ${sx*11},97.5 ${sx*11},99`,fill:'none',stroke:warna,'stroke-width':6,'stroke-linecap':'round'},k);return k;};
  tungkai(-1,-langkah,celanaB); tungkai(1,langkah,celana);
  const atas=h('g',{transform:`rotate(${condong} 0 66)`},g);   // seluruh tubuh atas condong dari pinggul
  const lengan=(sx,ayun,warna)=>{const a=Math.max(-10,Math.min(45,ayun));
    const l=h('g',{transform:`rotate(${-sx*a} ${sx*8} 38)`},atas);   // ayun>0 = menjauh dari badan
    h('path',{d:`M ${sx*8},38 C ${sx*15},44 ${sx*17},52 ${sx*14},58`,fill:'none',stroke:warna,'stroke-width':7.5,'stroke-linecap':'round'},l);
    h('circle',{cx:sx*14,cy:59.5,r:4.2,fill:warna===bajuB?kulitB:kulit},l);return l;};
  lengan(-1,lenganKi,bajuB);
  h('path',{d:'M -4,28 C -4,33 4,33 4,28 C 4.5,32 4.5,34 0,34.5 C -4.5,34 -4.5,32 -4,28 Z',fill:kulitB},atas);
  h('path',{d:'M -8.5,37 C -8.5,33 -4,31.5 0,31.5 C 4,31.5 8.5,33 8.5,37 C 10.5,46 12.5,56 11,66 C 6.5,69.5 -6.5,69.5 -11,66 C -12.5,56 -10.5,46 -8.5,37 Z',fill:baju},atas);
  h('path',{d:'M 11,66 C 12.5,56 10.5,46 8.5,37 C 10,42 12.5,54 11,66 Z',fill:bajuB,opacity:.55},atas);
  lengan(1,lenganKa,baju);
  const kp=h('g',{transform:`rotate(${miring} 0 32)`},atas);
  h('path',{d:'M 0,1.5 C 11.5,1.5 14,9.5 14,18 C 14,27 8,32.5 0,32.5 C -8,32.5 -14,27 -14,18 C -14,9.5 -11.5,1.5 0,1.5 Z',fill:kulit},kp);
  h('path',{d:'M -14,17 C -15.5,6 -8.5,-0.5 0,-0.5 C 9,-0.5 16,6.5 14.5,18 C 13.8,11 11,7.5 7.5,9.5 C 5,13.5 1.5,14 -1.5,10.5 C -4.5,14.5 -8.5,13.5 -10.8,9 C -12.8,8.5 -13.6,12.5 -14,17 Z',fill:rambut},kp);
  h('circle',{cx:-5,cy:19,r:2.3,fill:'#2b2b2b'},kp);
  h('circle',{cx:5,cy:19,r:2.3,fill:'#2b2b2b'},kp);
  h('path',{d:'M -3,25.5 C -1.5,27.8 1.5,27.8 3,25.5',fill:'none',stroke:'#2b2b2b','stroke-width':1.2,'stroke-linecap':'round'},kp);
  return g;
}
```

Pemakaian: `karakter(svg,{x:420,y:LANTAI,s:4.2,baju:'#e6c24a',condong:-4,miring:5,lenganKi:8,lenganKa:22})`.

**Variasi tokoh** (jangan mengubah proporsi di atas): warna baju/celana/kulit/rambut, `flip:-1` untuk menghadap kiri, dan **satu** properti tambahan per tokoh (topi, kacamata, tas, kerudung) yang juga digambar dari kurva. Pakai beragam warna kulit (`#f6dcbc`, `#d9a374`, `#a8714a`, `#6e4a32`). Rambut panjang = tambah satu path gelombang di belakang kepala (gambar **sebelum** path kepala).

## Pose - jangan kaku

- Tegak lurus simetris dilarang. Tiap karakter minimal punya dua dari: `condong` ±3-8°, `miring` kepala ±4-8°, `lenganKi` ≠ `lenganKa`.
- Garis aksi: `condong` dan `miring` berlawanan tanda supaya badan membentuk huruf S lembut, bukan tiang.
- `langkah` 8-14 untuk berjalan, 0 untuk berdiri; kalau `langkah:0`, beri beda ayun lengan minimal 10°.
- Kalau dua tokoh dalam satu adegan, beda `condong` dan skalanya minimal 10% supaya tidak kembar.

## Kedalaman

- Tiga lapisan: latar (rak, dinding, jendela) kontras rendah, tengah (karakter) tajam, depan (daun, benda) besar di tepi frame.
- Buram: `filter: blur(6px)` **satu kali** pada grup latar dan satu pada grup depan, bukan per objek. Kalau render lambat, ganti buram dengan opasitas 0,85 + warna lebih pucat.
- Karena tanpa garis tepi, siluet harus terbaca: terang-gelap karakter vs latar minimal satu tingkat, dan selalu ada elips bayangan kontak di kaki (sudah di dalam `karakter()`).

## Gerak khas

Semua gerak lewat parameter `karakter()` yang dihitung dari `t`, bukan path baru:

- Napas: `condong = base + Math.sin(t*1.6)*1.2`, badan naik-turun `sin(t*3)*6px` di grup pembungkus.
- Angguk: `miring = base + Math.sin(t*2.4)*2.5`.
- Ayun lengan jalan: `lenganKa = 18 + Math.sin(t*4)*14`, `lenganKi` beda fase (`t*4+Math.PI`).
- Kedip: `scaleY` mata 1→0,1→1 selama 0,12 dtk pada detik tertentu, misalnya `[1.4, 3.9]`.
- Objek masuk `ease.back` dari bawah; lintasannya melengkung (geser x dan y sekaligus), bukan garis lurus. Kamera geser pelan 20-40 px per adegan.

## Jebakan

- Jangan memberi garis tepi hitam; pemisah bentuk pakai beda warna atau path bayangan senada (`gelap()`).
- Jangan menulis ulang tubuh karakter di `scenes-*.js` - selalu panggil `karakter()` dari `shared.js`, supaya proporsinya sama di semua adegan.
- Jangan memakai `rect` atau garis lurus untuk anggota tubuh, rambut, awan, pohon, atau tangan; `rect` hanya boleh untuk benda yang memang kotak (layar, buku, kardus) dan itu pun dengan `rx` minimal 3.
- Jangan menggambar karakter yang mirip tokoh anime, game, atau maskot terkenal. Semua karakter dan properti buatan sendiri sesuai naskah.
- Jangan memakai `ayun` lengan di luar -10..45 - tangan akan tenggelam ke badan.

**Berat render:** ringan (sedang bila memakai buram).
