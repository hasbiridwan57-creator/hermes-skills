# VO lewat Google AI Studio TTS (jalur alternatif tanpa ElevenLabs)

Jalur ini dipakai saat user menyediakan API key Google AI Studio dan minta VO dibuat sendiri. Sebelum bertanya "mana key-nya": cek dulu lokasi tetap di mesin ini, `~/.config/harouter/google-ai-studio-key`. Baca dari sana lewat env var per perintah (`GOOGLE_AI_KEY=$(cat ~/.config/harouter/google-ai-studio-key)`) dan JANGAN menyalinnya ke folder proyek. Bila tak ada di lokasi itu, key baru dari chat tidak disimpan ke file; minta ditempel ulang, jangan berpura-pura punya akses.

## Format key: cek dulu sebelum menyalahartikan error

Key Google AI Studio punya DUA format, dan bedanya mengubah model apa yang tersedia:

- **Klasik** `AIza...` — API lama.
- **Generasi baru** `AQ.Ab8...` — token OAuth-style. **Jangan anggap salah format** karena tak berawalan `AIza`. Ini valid (HTTP 200) dan memakai daftar model generasi baru.

**Model text yang tersedia BERBEDA antar format.** Pada key `AQ.Ab8...`, `gemini-2.0-flash` TIDAK ada → panggilannya `404 Not Found` walau key valid. Sebelum menulis nama model ke kode, **ambil daftar model yang benar-benar tersedia**:

```
GET https://generativelanguage.googleapis.com/v1beta/models   (header x-goog-api-key)
```

Untuk penyusun naskah (text) pada key generasi baru pakai `gemini-flash-latest`, `gemini-2.5-flash`, atau `gemini-flash-lite-latest` — bukan `gemini-2.0-flash`. Jangan hardcode satu nama model; jadikan dropdown/konstanta agar tak mati total saat model di-retire.

## Model & endpoint

- Endpoint generatif: `POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`.
- **Kirim key via header `x-goog-api-key`, bukan query param `?key=`.** Query param muncul di history/log jaringan; header tidak.
- Model ringan untuk VO naratif Indonesia: `gemini-2.5-flash-preview-tts` (teruji stabil). Lainnya: `gemini-2.5-pro-preview-tts`, `gemini-3.1-flash-tts-preview`, `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`.
- Body: `{contents:[{parts:[{text}]}], generationConfig:{responseModalities:['AUDIO'], speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName}}}}}`. Suara pra-bangun: Charon, Puck, Kore, Zephyr, Aoede, Fenrir, dsb.
- Respons: audio base64 di `candidates[0].content.parts[].inlineData.data`, PCM mentah **24kHz 16-bit mono** (bukan WAV). `mimeType` = `audio/L16;codec=pcm;rate=24000`.

## Dua batas kuota berbeda — baca pesannya

- **Per-menit** (per model, sering 3/menit di tier gratis): retry dengan backoff ±1 menit.
- **Per-hari** (TTS tier gratis ≈ 10 permintaan/hari **PER MODEL**): `Quota exceeded ... retry in 23h30m`. Ini TIDAK bisa di-retry — tunggu reset harian atau pakai key berbayar. Satu video multi-adegan butuh 1 panggilan TTS PER ADEGAN (6–9x), jadi satu video bisa menghabiskan hampir seluruh kuota harian satu model.
- **Kuota dihitung per model, daftar modelnya terbatas.** Key `AQ.Ab8...` hanya punya 5 model TTS (`gemini-2.5-flash-preview-tts`, `gemini-2.5-pro-preview-tts`, `gemini-3.1-flash-tts-preview`, `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`). Habiskan satu model → loncat ke model berikutnya (suara `Charon` yang sama, kualitas setara untuk narasi) — jangan retry buta di model yang sama. Bedakan dari body error: mengandung `per day limit` → loncat model; selain itu → backoff lalu retry. Total jatah satu key ≈ 5 model × 10 = ~50 request/hari, cukup untuk ~5 video — setelah itu memang harus menunggu reset (~7–10 jam) atau render dengan VO yang sudah jadi.
- **429 di tengah batch: klip sebelum error tetap valid, sisanya gagal.** Kelompokkan paragraf jadi 2–4 klip panjang (satu video cukup 3–4 request) dan buat script resume (skip klip yang sudah ada >1KB). Tapi jangan campur model di satu video: bila satu klip gagal lalu loncat model, regenerate SEMUA klip di satu model yang masih punya kuota supaya suara konsisten antar klip.
- Tangani 429 dengan menampilkan pesannya ke user; jangan biarkan status menggantung di "membuat VO..." tanpa pesan (gejala umum: handler menampilkan error di elemen yang tidak dipantau, terlihat seperti hang).

## Urutan kerja

1. Naskah di-ACC dulu sebelum generate apa pun; kalimat yang dipilih user untuk diganti tulis ulang persis seperti diminta.
2. Tulis teks VO bersih ke `vo/teks-vo.txt`, pisah per paragraf = satu klip per generate (jeda natural antar paragraf, dan tiap klip bisa di-retry sendiri saat kena rate limit). Tulis domain yang akan dieja TTS sebagai kata terpisah (`harouter titik my titik id`) — penggabungan jadi satu token layar dilakukan build, bukan di naskah TTS.
3. Generate tiap paragraf, simpan PCM mentah ke `vo/parts/pN.raw`, lalu gabungkan dengan skrip join yang menulis header WAV di **sample rate yang sama dengan PCM**. Dari durasi PCM asli tiap paragraf (+ jeda gabung 0.35s) tulis `vo/scene_bounds.json` — inilah sumber batas adegan yang EXACT (jangan turunkan batas adegan dari proporsi jumlah kata naskah; meleset 1–3 dtk dan scene berganti di tengah kalimat).
4. Normalisasi VO ke sekitar −16 LUFS (`loudnorm`) untuk dipakai sebagai track narasi; target mux final tetap −14 LUFS.
5. Transkripsi per-kata untuk timing visual, verifikasi kata terakhir mencapai hampir akhir durasi.
6. **Selaraskan teks naskah ke timing transkrip, jangan pakai teks Whisper apa adanya.** Whisper salah dengar nama diri dan istilah asing ("Berthier" → "Bertier", "Bologna" → "Bolonya", "Monteveglio" → "Castile Montevelio") dan kadang menggeser batas kata. Alignment via `difflib.SequenceMatcher` atas kata yang dinormalisasi (buang tanda baca, lowercase) memetakan tiap token naskah asli ke kata transkrip; token yang tak terdengar diinterpolasi di antara tetangganya. Hasil: subtitle ejaan benar dengan timing asli.
7. **Anchor tiap paragraf ke batas PCM asli (`part_bounds.json`), bukan ke timestamp Whisper.** Whisper meleset hingga ~0,7 dtk di peralihan paragraf (kadang lebih bila satu kata muncul berkali-kali). Metode yang terbukti: untuk tiap paragraf ambil kata Whisper pertama yang midpoint-nya jatuh di [start, end) paragraf itu sebagai anchor `(whisper_t → pcm_t)`, tambahkan anchor ekor `(kata terakhir end → akhir PCM)`, lalu remap timeline piecewise-linear antar anchor. Verifikasi: kata terakhir harus berakhir di akhir VO ±0,1 dtk.
   - Jangan mencocokkan paragraf lewat kata pertamanya saja ("Napoleon" bisa muncul 10x dalam satu VO) — pencocokan itu pernah memindahkan satu paragraf 5,3 dtk sehingga kata terakhir melewati durasi VO.

## Pitfall

- **Free tier 429 — dua jenis (lihat di atas).** Bedakan per-menit (retry) vs per-hari (tunggu reset). Bagi naskah per paragraf dan beri jeda antar paragraf. Generate lama = proses background + notify, jangan foreground yang menggantung.
- **Header WAV harus sama sample rate-nya dengan PCM.** Menandai PCM 24kHz sebagai 48kHz membuat audio terdengar melompat 2x: durasi file tampak benar, decode bersih, tetapi konten jadi tidak bisa ditranskripsi (Whisper menghasilkan kata tidak nyambung). Pastikan sample rate header = sample rate sumber PCM.
- **Whisper akurat pada 16kHz mono, bukan 48kHz.** Audio 48kHz yang identik secara RMS bisa ditranskripsi jadi sampah berulang. Selalu resample ke 16kHz mono via ffmpeg (`-ar 16000 -ac 1 -f s16le`) sebelum `model.transcribe`, dan kirim **numpy array** (bukan path file) untuk menghindari error decoder PyAV. Di mesin ini faster-whisper tersedia di venv `~/lemo-opuscar/.venv` (pakai `~/lemo-opuscar/.venv/bin/python`).
- **VAD bisa memotong seluruh narasi.** `vad_filter=True` pernah menyisakan 2 kata dari 74. Gunakan `vad_filter=False` untuk VO yang bersih; verifikasi jumlah kata dan kalimat terakhir masuk akal.
- **Timestamp meleset = sample rate salah, bukan teks salah.** Jika teks benar tetapi `t1` terakhir melebihi durasi audio, sample rate yang dipakai Whisper tidak cocok dengan konten; jangan menskalakan timestamp secara manual.
- **Jangan simpan key ke file.** Gunakan environment variable (server) / localStorage (browser), rotasi/revoke setelah produksi selesai.