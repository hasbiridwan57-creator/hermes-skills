# Referensi Gemini 3.8 Flash TTS

Sumber: dokumentasi Google (ai.google.dev, docs.cloud.google.com) dan daftar voice dari halaman pihak ketiga (mindstudio, replicate, ui-skills). Tag dan voice bisa berubah. Jika web search tersedia, cek ulang halaman "Prompting guide" Gemini 3.8 TTS sebelum memakai tag yang tidak ada di daftar ini.

## Dua jenis ekspresi

- **Gaya sepanjang satu giliran** (emosi, tempo, volume, cara bicara) ditulis di `speech_metadata.style`, bukan di dalam teks.
- **Kejadian suara sesaat** ditulis di dalam teks dengan kurung sudut: `<short pause>`, `<sigh>`, `<laugh>`, `<cough>`, `<breath>`, `<gasp>`.
- Model lama memakai kurung siku seperti `[sigh]`. Gemini 3.8 memakai kurung sudut.
- Teks diperlakukan sebagai transkrip verbatim. Instruksi seperti "katakan dengan sedih:" di dalam teks akan ikut dibacakan.
- Penekanan: satu kata dengan huruf kapital (VERY, GRATIS). Jangan lebih dari satu atau dua per potongan.
- Disfluensi seperti "uhm" ditulis langsung di teks, hanya jika naskah memang menginginkannya.

## Aturan pemakaian tag

- Pakai seperlunya: `<short pause>` di sela kalimat kunci atau sebelum informasi penting, `<sigh>` hanya untuk kekecewaan yang jelas. Kira-kira satu tag per 2 sampai 3 kalimat sudah cukup.
- Jangan menambah tag di tempat naskah asli sudah punya tanda baca yang cukup jelas.
- Jangan menambah atau menghapus kata naskah. Tag dan kapital tidak dihitung saat pengecekan kelengkapan.

## Pembersihan teks untuk TTS

| Jenis | Ubah jadi | Contoh |
|---|---|---|
| Angka dan satuan | Kata | 211,7 MB menjadi "dua ratus sebelas koma tujuh megabyte" |
| Persen, mata uang | Kata | 20% menjadi "dua puluh persen" |
| URL | Titik jadi "dot" | getartcraft.com menjadi "getartcraft dot com" |
| Singkatan yang dibaca huruf | Pisah atau tulis bunyi | RAM dibiarkan jika sudah lazim dibaca "ram" |
| Typo yang jelas | Perbaiki | "Microsot" menjadi "Microsoft" |
| Kalimat janggal atau mungkin salah | **Jangan ubah**, tandai ke pengguna | |

Nama produk dan istilah asing yang berisiko salah baca masuk ke daftar ejaan (lihat SKILL.md langkah 4).

## Voice bawaan (30) dan karakternya

| Nada naskah | Voice |
|---|---|
| Santai, YouTuber, review | Puck (upbeat), Zubenelgenubi (casual), Achird (friendly), Sadachbia (lively), Callirrhoe (easy-going), Umbriel (easy-going) |
| Edukatif, penjelasan | Charon (informative), Rasalgethi (informative), Sadaltager (knowledgeable), Iapetus (clear), Erinome (clear) |
| Profesional, korporat, berita | Kore (firm), Orus (firm), Alnilam (firm), Schedar (even) |
| Storytelling, dramatis | Fenrir (excitable), Algenib (gravelly), Gacrux (mature), Enceladus (breathy) |
| Hangat, lembut, menenangkan | Sulafat (warm), Vindemiatrix (gentle), Achernar (soft), Aoede (breezy) |
| Energik, iklan, anak muda | Zephyr (bright), Autonoe (bright), Leda (youthful), Laomedeia (upbeat), Pulcherrima (forward) |

Catatan: kualitas tiap voice untuk bahasa Indonesia belum terverifikasi. Selalu sarankan tes teks pendek di 2 sampai 3 voice dulu.

## Konsistensi suara antar potongan

- Pakai voice yang sama untuk semua potongan.
- Awalan Style yang sama. Perubahan mood per potongan dibuat sebagai tambahan di akhir Style, bukan mengganti awalan.
- Panduan Google menyarankan merancang persona lewat Voice design, lalu memakai `style` hanya untuk penyesuaian per giliran.
- Potongan yang melenceng bisa digenerate ulang sendiri tanpa mengulang yang lain.
- Samakan volume saat editing.

## Ukuran potongan

Default 500 sampai 800 karakter, batas keras 1000. Ini pilihan konservatif karena batas resmi per generate di AI Studio belum ditemukan. Jika pengguna bilang AI Studio mereka sanggup lebih panjang, ikuti angka mereka.
