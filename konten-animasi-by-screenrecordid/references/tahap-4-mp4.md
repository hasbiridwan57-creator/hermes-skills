# Tahap 4 - Convert ke MP4

Bisa dikerjakan di chat mana saja. Yang dibutuhkan `<nama>-paket.zip` dari Tahap 3 (HTML, audio, `.srt`). Checkpoint hanya wajib untuk efek suara.

1. Ekstrak zip ke `/mnt/user-data/outputs/` dengan `unzip`. **Jangan membaca isi HTML**, karena tidak diperlukan untuk render. Kalau pengguna mengunggah HTML biasa (bukan zip), pakai saja apa adanya.
2. Cek prasyarat: `python scripts/render_mp4.py --check`.
3. Tanyakan sekali dalam satu pesan, kalau belum disebut: musik **sendiri (unggah file)**, **musik sintetis**, atau **tanpa musik**; dan **efek suara: ya atau tidak**. Tidak dijawab: tanpa musik, tanpa efek suara. Musik sintetis atau efek suara dipilih → baca `audio-sintetis.md` dulu.
4. Render:

```bash
python scripts/render_mp4.py /mnt/user-data/outputs/<nama>.html \
  --out /mnt/user-data/outputs/<nama>.mp4 --audio <audio> [--music <musik> --music-vol 0.18] [--scale 0.5] [--fps 24]
```

   - Musik diulang bila lebih pendek dari video, mengecil otomatis saat VO bicara, dan fade out di akhir. Kalau terlalu keras atau pelan, ubah `--music-vol` (0,1-0,3).
   - Render 60 detik pada 30 fps berarti 1.800 frame, sekitar 2-3 menit. Untuk 120 detik atau kalau render lambat, pakai `--fps 24`. `--scale 0.5` untuk draft cepat.
   - **Video panjang** (di atas sekitar 3 menit): render per potongan supaya tidak terputus di tengah, lalu gabung. Potongan dirender tanpa suara; VO dan musik masuk saat penggabungan:

     ```bash
     python scripts/render_mp4.py <html> --range 0-120 --out p1.mp4
     python scripts/render_mp4.py <html> --range 120-240 --out p2.mp4      # dst. sampai durasi habis
     python scripts/render_mp4.py --join p1.mp4 p2.mp4 --audio <audio> [--music <musik>] --out <nama>.mp4
     ```

     Pakai opsi `--fps` dan `--scale` yang sama di semua potongan. Kalau satu potongan gagal, ulangi potongan itu saja. Patokan waktu: sekitar 2-3 menit render per menit video.
   - Jalankan di latar belakang dan pantau lognya. Jangan menampilkan log per frame di chat.
5. `ffprobe` hasilnya (durasi, resolusi, ada audio atau tidak), lalu kirim dengan `present_files`. Ingatkan bahwa `<slug>.srt` di paket bisa diunggah ke YouTube atau dipakai di editor.

**Kalau prasyarat tidak ada**, jangan gagal diam-diam. Tawarkan dua jalan:
- Jalankan perintah yang sama di komputer sendiri setelah `pip install playwright && playwright install chromium` dan memasang ffmpeg.
- Atau **rekam layar** halaman HTML-nya (layar penuh, tombol Putar), lalu gabungkan dengan audio (dan musik) di editor video.

Kalau checkpoint ikut diunggah, simpan patch `{"tahap": 4, "next": "Selesai", "files": {"mp4": "<nama>.mp4"}, "unggah_berikutnya": []}`.
