# peta-perjalanan
**Palet:** laut `#cfe3ea`, darat `#efe6d2`, garis pantai `#b9a98a`, rute `#d9482b`, pin gelap.
**Teknik:** peta digambar sendiri sebagai path SVG garis besar wilayah (tanpa data peta dari luar), selalu diberi label nama. Rute tergambar lewat dashoffset dengan penanda bergerak dari `getPointAtLength`; panjang path dihitung di `setup`. Pin berdenyut, wilayah terisi warna, callout bergaris.
**Gerak khas:** kamera terbang antar lokasi lewat `lerp` transform grup peta.
**Cara menjelaskan:** Rute tergambar; kamera terbang antar lokasi.
**Jebakan:** bentuk wilayah adalah stilisasi, jadi jangan dipakai untuk menunjukkan batas presisi.
**Berat render:** sedang.
