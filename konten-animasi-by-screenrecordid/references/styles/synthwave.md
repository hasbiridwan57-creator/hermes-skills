# Synthwave

Neon ala 1980-an: grid perspektif menuju horizon, matahari bergaris, langit ungu-magenta, cahaya berpendar. Cocok untuk teknologi, musik, malam.

**Palet:** ungu tua `#1a0b3b`, magenta `#ff2e97`, cyan `#00e5ff`, kuning-jingga untuk matahari. Teks putih dengan glow.
**Teknik:**
- Grid lantai: elemen dengan `transform: perspective(600px) rotateX(70deg)` dan `background` garis kotak; `background-position-y = (t * kecepatan) % ukuranKotak` agar grid maju terus.
- Matahari: lingkaran gradasi kuning ke magenta, ditutup garis-garis horizontal (mask atau rect warna latar) yang menebal ke bawah.
- Glow: `text-shadow` dan `box-shadow` berlapis dengan warna neon, tanpa blur besar yang berubah tiap frame.
- Scanline tipis (`repeating-linear-gradient`) sebagai overlay statis, bintang titik dari `rng`.
**Gerak khas:** grid maju stabil, matahari naik pelan, teks masuk dengan flicker neon (opasitas 0/1 pada beberapa langkah deterministik lalu stabil).
**Jebakan:** kontras teks. Selalu beri glow dan ukuran besar.
