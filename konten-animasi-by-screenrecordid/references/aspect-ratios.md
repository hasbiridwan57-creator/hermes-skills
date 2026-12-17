# Rasio aspek

| Rasio | W x H | Pakai untuk |
|---|---|---|
| 9:16 | 1080 x 1920 | Reels, TikTok, Shorts |
| 16:9 | 1920 x 1080 | YouTube, presentasi |
| 1:1 | 1080 x 1080 | Feed |
| 4:5 | 1080 x 1350 | Feed Instagram |

Atur `CFG.W`, `CFG.H` di template. Semua ukuran dalam piksel stage, bukan viewport.

## Area aman
- **9:16:** sisakan 220 px dari atas, 380 px dari bawah (tertutup UI aplikasi), 60 px kiri-kanan. Taruh teks dan subjek utama di tengah.
- **16:9:** margin 90 px semua sisi.
- **1:1 dan 4:5:** margin 70 px.

Subtitle (`#cap`) mengikuti variabel `--safeB`, yang diatur dari `CFG.safeB`. Komposisi dirancang ulang per rasio (portrait: susun vertikal, lansekap: susun horizontal), bukan sekadar diregangkan.
