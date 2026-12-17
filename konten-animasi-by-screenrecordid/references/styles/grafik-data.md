# grafik-data
**Palet:** latar tenang `#f6f4ef` atau `#101418`; satu warna sorot, sisanya abu-abu.
**Teknik:** komponen di `shared.js`: batang peringkat (ukuran `lerp`, urut ulang lewat `lerp` posisi), garis waktu (dashoffset, titik ujung, label nilai), penghitung angka (`Math.round(lerp(...))`), grid titik 10x10 yang terisi berurutan, donut (`stroke-dasharray`), callout. Skala dihitung sendiri.
**Gerak khas:** satu grafik per adegan; sorot satu perubahan kunci tepat saat kata kuncinya diucapkan.
**Varian koran** (bila diminta): latar salmon `#FFF1E5`, tinta `#33302E`. Judul serif dengan sub-judul, garis grid setipis rambut, satu seri sorot merah anggur di antara seri abu-abu, label langsung di ujung garis tanpa legenda, catatan tulisan tangan berpanah goyang yang muncul setelah garis melewatinya, dan baris sumber berhuruf kapital kecil di kaki. Halaman bergulir dari panel ke panel di bawah judul yang tetap.
**Cara menjelaskan:** Satu perubahan kunci disorot; angka menghitung naik.
**Jebakan:** angka hanya dari naskah dan sumber. Jangan mengarang titik data di antara angka sumber: kalau hanya ada dua angka, pakai dua batang, bukan kurva. Sumbu batang mulai dari nol.
**Berat render:** ringan-sedang.
