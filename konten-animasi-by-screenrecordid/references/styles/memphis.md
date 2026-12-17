# memphis
**Palet:** pastel `#f9c3d2`, `#a9e5d0`, `#cbb8f4`, `#fff0a6`, krem `#fff8ec`; primer magenta `#ff4f9b`, biru `#2b62ff`, kuning `#ffd02e`, teal `#00b2a0`, merah `#ff5a3c`; hitam.
**Teknik:** SVG. Setiap bentuk = isi datar + garis hitam tebal + bayangan keras (salinan hitam yang digeser, tanpa blur). Dekor: coretan bergelombang, zigzag, grid titik, kepingan terrazzo, segitiga konfeti. Latar pastel terbelah oleh baji warna lain. Huruf tebal membulat dan huruf blok.
**Lapisan akhir:** butir cetak tipis dari tile noise yang dibuat sekali.
**Gerak khas:** patah-patah 12 langkah per detik (`Math.floor(t*12)/12`); bentuk muncul satu per satu dengan `ease.back`; coretan tergambar lewat dashoffset; squash dan stretch.
**Cara menjelaskan:** pindah adegan dengan pita bergaris atau polkadot yang menyapu layar; panah berupa bentuk gemuk bergaris tebal; penghitung berupa stiker yang muncul tiap angka berubah; momen kunci diberi starburst berputar.
**Jebakan:** paling banyak sekitar 12 dekor per adegan dan jangan menaruh dekor di belakang teks.
**Berat render:** ringan-sedang.
