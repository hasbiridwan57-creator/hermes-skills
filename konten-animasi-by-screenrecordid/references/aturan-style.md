# Aturan untuk semua style (Tahap 3)

1. Tekstur diam (butir, serat, kertas) dibuat sekali di `setup` lalu dipakai ulang; jangan mengolah piksel per frame.
2. Adegan baru tidak selalu berarti ganti layar. Bila idenya berlanjut, elemen penting digambar di posisi yang sama pada akhir adegan lama dan awal adegan baru (lewat fungsi di `shared.js`) sehingga crossfade tidak terlihat, lalu elemen itu bergerak atau berubah. Ganti layar penuh hanya saat topik, waktu, atau tempat berpindah, memakai transisi khas style.
3. Ukuran teks dengan `U = Math.min(CFG.W, CFG.H) / 1080`: judul minimal `66*U`, label minimal `42*U`, angka kunci minimal `96*U`.
4. Catat kejadian yang perlu bunyi (untuk efek suara opsional di Tahap 4) lewat patch `{"animasi": {"kejadian": {"3": [{"dt": 0.8, "jenis": "pop"}]}}}`: kunci = nomor adegan, `dt` = detik sejak awal adegan, `jenis` salah satu dari pop (benda muncul), ketuk (label mendarat, angka berdetak), desis (ganti layar, gerak kamera besar), gores (garis digambar), cap (benda berat mendarat), benar, salah, puncak (momen terpenting). Paling banyak 4 per adegan dan satu `puncak` per video.
