# Musik dan efek suara buatan kode (Tahap 4, opsional)

Dibaca hanya kalau pengguna memilih musik sintetis atau efek suara. Musik sintetis hanyalah alas nada sederhana, bukan pengganti lagu; sebut sekali. Efek suara butuh waktu adegan, jadi checkpoint harus ikut diunggah; tanpa checkpoint hanya musik sintetis yang bisa dibuat.

1. Ambil durasi (`audio.duration` di checkpoint, atau `ffprobe` pada audio) dan daftar `start` dari `python scripts/checkpoint.py show <ckpt> --key timing`.
2. Kalau checkpoint punya `animasi.kejadian`, tulis `/mnt/user-data/outputs/kejadian.json` berisi daftar `{"t": <start adegan + dt>, "jenis": "..."}`. Tanpa itu, skrip memakai cadangan: desis dan ketuk di tiap pergantian adegan.
3. Jalankan:

   ```bash
   python scripts/suara.py <durasi> <start1,start2,...> /mnt/user-data/outputs [/mnt/user-data/outputs/kejadian.json]
   ```

   Hasilnya `musik-sintetis.wav` dan `sfx-sintetis.wav`.
4. Bila efek suara dipakai, campur ke VO dulu:

   ```bash
   ffmpeg -y -i <audio VO> -i sfx-sintetis.wav -filter_complex "[1]volume=0.6[s];[0][s]amix=inputs=2:normalize=0:duration=first" -c:a aac -b:a 160k vo-sfx.m4a
   ```
5. Render seperti di `tahap-4-mp4.md`, dengan `--audio vo-sfx.m4a` bila efek suara dipakai dan `--music musik-sintetis.wav --music-vol 0.18` bila musik sintetis dipakai.
6. Nuansa lain diminta: ubah akor (`AK`), tempo, atau bunyi di salinan `suara.py`. Jangan mengunduh audio dari internet.
