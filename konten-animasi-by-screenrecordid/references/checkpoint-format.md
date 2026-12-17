# Bentuk state checkpoint

State disimpan sebagai JSON di blok `<!-- STATE ... STATE -->` di akhir `CHECKPOINT-<nama>.md`. Bagian atas file adalah ringkasan yang dibuat otomatis untuk dibaca manusia. Jangan mengedit file ini dengan tangan; selalu pakai `checkpoint.py save` dengan patch.

| Kunci | Diisi di | Isi |
|---|---|---|
| `judul`, `slug` | Tahap 1 | Judul kerja dan nama file |
| `tahap` | tiap tahap | 0 draf naskah, 1 naskah disetujui, 2 VO, 3 animasi, 4 MP4 |
| `next` | tiap tahap | Satu kalimat langkah berikutnya |
| `unggah_berikutnya` | tiap tahap | File yang harus diunggah di chat berikutnya |
| `keputusan` | Tahap 1 | `jenis_naskah`, `platform`, `rasio` (9:16, 16:9, 1:1, 4:5), `durasi_target` (patokan kata saja), `style_animasi`, opsional `style_kustom`, `caption` (true/false), opsional `voice` |
| `profil` | Tahap 1 | Isi `profil-lembaga.json`: `nama`, `singkatan`, `warna`, `penutup`, `akun`, `logo` (nama file) |
| `sumber_fakta` | Tahap 1 | Daftar fakta pendek dari sumber |
| `naskah` | Tahap 1 | `scenes` [{`no`, `bagian`, `waktu`, `vo`, `teks`, `visual`}], `cek_fakta`, `caption`, `tagar` |
| `vo` | Tahap 2 | `rekomendasi`, `style_mode`, `base_style`, `pronunciation`, `potongan` |
| `timing`, `captions`, `timing_sumber`, `audio` | Tahap 3 | Diisi `timing.py`. `audio.duration` = durasi final dasar video |
| `animasi` | Tahap 3 | `selesai` (nomor adegan yang sudah ditulis), `file`, opsional `kejadian` (untuk efek suara) |
| `files` | tiap tahap | Nama file yang dihasilkan |
| `catatan` | kapan saja | Hal yang perlu diingat (kalimat janggal, keputusan pengguna) |

Patch: dict digabung rekursif, list diganti utuh, `null` menghapus kunci. `ubah_adegan` mengubah adegan tertentu berdasarkan `no`.
