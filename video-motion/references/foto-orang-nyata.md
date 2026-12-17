# Foto orang asli (portrait) untuk video motion

Kadang Hasbi minta video pakai **wajah/foto orang nyata** ("biar lebih real"), bukan
ilustrasi/SVG — mis. potret Jensen Huang, Elon Musk, figur publik. Foto AI-generatif
TIDAK diterima: wajahnya salah / terlihat palsu. Pakai foto nyata bebas-pakai.

## Langkah

1. **Sumber foto nyata = Wikimedia Commons** (legal, bebas pakai, resolusi besar).
   Unduh via endpoint `Special:FilePath` yang otomatis redirect ke file aslinya:
   ```bash
   UA="HermesVideoBot/1.0 (kontak: hasbi)"
   curl -L -A "$UA" -o assets/img/<nama>.jpg \
     "https://commons.wikimedia.org/wiki/Special:FilePath/<NAMA_FILE_DI_COMMONS>.jpg"
   ```
   - Cari nama file di `commons.wikimedia.org` (kotak pencarian) → salin nama persisnya.
   - `-A "$UA"` wajib: tanpa User-Agent, Wikimedia menolak (HTTP 403).
   - Pilih foto **frontal, wajah besar & jelas**, sendirian (satu orang) — memudahkan
     penghapusan latar. Foto berpasangan/berkelompok = susah diisolasi.

2. **Hapus latar → hanya subjeknya.** `rembg` model `u2net_human_seg` (segmentasi
   manusia, bukan model umum `u2net`) supaya cuma orangnya yang tersisa:
   ```python
   from rembg import remove, new_session
   from PIL import Image
   sess = new_session('u2net_human_seg')
   im = Image.open('assets/img/<nama>.jpg').convert('RGB')
   out = remove(im, session=sess, alpha_matting=True,
                alpha_matting_foreground_threshold=240,
                alpha_matting_background_threshold=15,
                alpha_matting_erode_size=12)
   out.save('assets/img/<nama>_nobg.png')   # PNG dgn alpha
   ```
   - Instal: `pip3 install rembg` (butuh `onnxruntime`, biasanya sudah ada).
   - Komposit ke latar kertas `#F7F6F0` untuk pratinjau, tapi simpan versi PNG
     transparan sebagai aset render.
   - **Wajib verifikasi visual** hasil hapus-latar (vision_analyze pada JPG kecil):
     pastikan hanya SATU orang (yang dimaksud), wajah utuh, tak ada anggota tubuh
     orang lain yang ikut tersisa.

3. **Close-up wajah bila perlu.** Foto square/portrait Wikimedia sering sudah fokus
   wajah. Untuk versi lebih close, crop bagian atas sebelum hapus latar:
   ```python
   w,h = im.size; im = im.crop((0,0,w,int(h*0.78)))   # buang badan bawah
   ```
   lalu jalankan rembg pada hasil crop.

## Jebakan

- **Jangan pakai foto AI untuk wajah orang nyata** — Hasbi mau yang nyata/real.
  Selalu cari foto nyata dulu; AI hanya cadangan terakhir untuk objek non-wajah.
- **Jangan pakai `u2net` umum** untuk potret orang → sering menyisakan artefak latar
  di sekitar rambu/tubuh. `u2net_human_seg` lebih bersih untuk subjek manusia.
- **vision_analyze flaky pada PNG besar/RGBA** → konversi ke JPG kecil dulu sebelum
  dikirim ke vision; jangan mengandalkan satu hasil vision saja, verifikasi mekanis
  (ukuran, jumlah kontur) bila perlu.
- **Foto frontal & sendirian** adalah prasyarat hapus-latar yang bersih — foto
  tiga-perempat/berkelompok menghasilkan potongan jelek. Pilih foto sumber dengan hati-hati.
