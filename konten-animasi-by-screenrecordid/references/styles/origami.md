# Origami (kertas lipat)

Dunia dari kertas terlipat: gunung, pohon, dan satwa berupa bidang segitiga dengan sisi terang dan gelap, nuansa tenang. Berbeda dari papercut: papercut = lapisan datar, origami = lipatan bersegi.

**Palet:** monokrom satu keluarga warna (contoh biru: `#e8eef2` langit, `#b9cfe0` `#8fb2cc` `#6a92b3` `#3f6a8f` sisi gunung, `#f4f7f9` puncak), aksen cokelat batang `#7a5838`. Boleh ganti keluarga warna (hijau, jingga) sesuai topik, tetap 4-6 tingkat terang.

**Teknik:**
- Setiap objek = kumpulan segitiga/poligon. Lipatan dibuat dengan membagi bentuk di satu garis: sisi kiri lebih terang, sisi kanan lebih gelap (cahaya dari kiri atas).
- Fungsi `fold(points, puncak, warnaTerang, warnaGelap)` di `shared.js`: membagi poligon menjadi dua dari puncak ke alas.
- Tekstur kertas: satu `feTurbulence` statis (baseFrequency sekitar .9, numOctaves 2) sebagai overlay `mix-blend-mode: multiply` opasitas 0,08 di atas seluruh stage.
- Bayangan jatuh lembut: `drop-shadow(0 6px 6px rgba(30,50,70,.25))` per grup lapisan.
- Sungai/jalan = pita kertas berlapis 2-3 warna.

**Gerak khas:** objek "terlipat terbuka" (scaleY dari 0 di garis alas, `ease.back`), burung kertas mengepak dengan interpolasi titik sayap, pohon bergoyang rotasi ±1°, kamera parallax pelan.

**Jebakan:** jangan memakai gradasi halus; terang-gelap harus berupa bidang tegas. Batasi sekitar 40 poligon per adegan.

**Berat render:** ringan-sedang.

## Pengayaan
tiap faset diberi gradasi cahaya sendiri; rusuk bersama ditandai lipatan lembah (gelap) atau gunung (terang); kertas dua nada untuk sisi depan dan belakang. Model terbuka dari lembar datar, lipatan demi lipatan. Latar berupa meja studio mulus dengan bayangan meja lembut. Kamera bergerak menyusuri satu meja panjang. Panah berupa kertas berlipat di meja dengan label tercetak di atasnya, angka di kartu tenda yang melipat ulang, tekanan berupa kilau lampu utama.
