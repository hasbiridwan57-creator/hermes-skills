# Pixel art

Resolusi rendah dibesarkan tanpa penghalusan, palet terbatas, gerak bertahap. Nostalgia, game, humor.

**Palet:** 8-16 warna tetap (mis. palet PICO-8 atau Sweetie 16). Jangan keluar dari palet.
**Teknik:**
- Gambar di `<canvas>` kecil (9:16 -> 180x320; 16:9 -> 320x180), lalu CSS `width:100%; image-rendering: pixelated`.
- Gambar ulang seluruh canvas tiap `update` dengan `fillRect` bilangan bulat. Posisi selalu `Math.round`.
- Parallax: tiap lapisan bergeser bilangan bulat piksel, `Math.floor(-t * kecepatan) % lebarTile`.
- Animasi sprite 2-4 frame, ganti frame dengan `Math.floor(t * 8) % jumlahFrame`.
- Teks: font piksel dibuat dari array bitmap kecil, atau `font-family: monospace` ukuran kelipatan bulat dengan `image-rendering` pada canvas.
**Gerak khas:** langkah 8-12 per detik, kamera bergeser per piksel, transisi dengan tirai kotak (dither/mosaic).
**Jebakan:** koordinat pecahan membuat tepi buram. Bulatkan semuanya.
