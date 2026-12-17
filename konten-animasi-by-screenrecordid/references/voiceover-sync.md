# Sinkronisasi voice over

> Di skill ini, timing dihitung otomatis oleh `scripts/timing.py` (termasuk menggabung beberapa file VO). Panduan di bawah untuk mengecek atau mengoreksi hasilnya secara manual.

## Dengan file audio
1. `python scripts/probe_audio.py voice.mp3` memberi `duration` dan `speech` (daftar segmen bicara hasil deteksi jeda).
2. Petakan segmen ke kalimat naskah berurutan. Jeda panjang (>0,6 dtk) biasanya batas kalimat atau paragraf.
3. Kalau jumlah segmen tidak cocok dengan jumlah kalimat, jangan menebak. Minta pengguna timestamp per kalimat (cukup mulai tiap adegan).
4. Mulai adegan 0,2-0,4 dtk sebelum suara. Durasi total animasi = durasi audio + 0,5-1 dtk di akhir.

## Tanpa audio (perkiraan)
- Bahasa Indonesia: sekitar 2,5 kata per detik (150 kata per menit) untuk narasi tenang. Cepat: 3 kata/dtk. Dramatis atau lambat: 2 kata/dtk.
- Durasi adegan = kata / laju + jeda 0,4 dtk. Minimal 2 dtk.
- Tandai sebagai perkiraan. Setelah pengguna punya audio asli, hitung ulang dan sesuaikan `start` dan `dur` tiap adegan.

## Di kode
Durasi dan awal adegan adalah angka di `SCENES`. Menyesuaikan audio berarti mengubah angka itu (dan `CAPTIONS`), bukan mengubah animasinya. Itu sebabnya gerak harus ditulis relatif terhadap waktu lokal adegan.
