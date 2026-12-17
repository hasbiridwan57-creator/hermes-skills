# Kontrak timeline (engine)

Semua animasi adalah fungsi dari waktu. Player dan renderer MP4 memanggil `seek(t)` yang sama, jadi hasil preview dan MP4 identik.

## Bentuk adegan
```js
S(no, { fadeIn: .3, fadeOut: .4,
  setup(root){ /* dipanggil sekali: bangun DOM/SVG di root */ },
  update(t, root, p){ /* t = detik sejak awal adegan, p = t/dur (0..1). Atur atribut/transform saja. */ } });
```
`S(no, ...)` mengambil `start` dan `dur` adegan nomor `no` dari `T` (timing di checkpoint) dan menambah 0,3 dtk tumpang tindih untuk crossfade. `CAPTIONS=[{a,b,text}]` (juga dari checkpoint) menampilkan subtitle di waktu global a..b. Keduanya diisi `build_anim.py`; jangan menulis angka waktu di adegan.

## Aturan deterministik (wajib)
- Dilarang: CSS `animation`/`transition`, `Math.random()`, `Date.now()`, `performance.now()`, `setTimeout`/`setInterval`, `requestAnimationFrame` di dalam adegan.
- Untuk acak pakai `rng(seed)`, dibuat di `setup`, atau `rng(seed + frame)` di `update` untuk getar per frame.
- `update` harus idempoten: hasilnya hanya bergantung pada `t`, bukan pada panggilan sebelumnya. Jangan menumpuk akumulasi (`x += ...`); hitung posisi langsung dari `t`.
- Bangun elemen di `setup`, bukan di `update`.

## Helper tersedia
`clamp`, `lerp`, `prog(t,a,b)` (0..1 antara a dan b), `ease.out/inOut/back/bounce`, `rng(seed)`, `h(tag, attrs, parent)` (membuat elemen HTML atau SVG; atribut khusus `style` dan `text`), `CFG.W/H/FPS`.

## Gerak yang enak
- Masuk: `ease.out` atau `ease.back` 0,4-0,7 dtk. Keluar: lebih cepat dari masuk.
- Beri jeda napas: objek utama diam minimal 0,5 dtk sebelum adegan berakhir.
- Satu gerak utama per momen. Gerak latar pelan (siklus 6-20 dtk) lewat `Math.sin(t * k)`.
- Sinkronkan gerak penting dengan kata kunci narasi.

## Performa render
- Hindari `filter: blur()` besar pada banyak elemen dan `box-shadow` blur besar yang berubah per frame.
- `drop-shadow` pada grup lapisan (bukan tiap elemen) cukup murah.
- Canvas 2D boleh. Gambar ulang seluruh canvas tiap `update`.
- Font: pakai font stack sistem atau font base64. Font dari internet tidak termuat saat render offline.
