# kolase-dokumenter
**Palet:** meja kraft `#c9a77a`, kertas gading, stabilo `#ffe14d`, spidol merah `#d7263d`, tinta hitam.
**Teknik:** potongan kertas bertepi sobek (polygon bertitik kasar); kliping berisi judul asli dari naskah dan blok garis abu sebagai teks tiruan; "foto" berupa siluet ber-pattern halftone; label dari huruf guntingan (tiap huruf kotak sendiri, rotasi kecil); selotip. Stabilo berupa rect di belakang teks yang melebar. Lingkaran spidol tergambar lewat dashoffset.
**Gerak khas:** potongan jatuh dengan rotasi kecil dan `ease.back`; kamera mendekat pelan (skala 1 ke 1,08) ke bukti.
**Pengayaan:** potongan kertas bergerak patah-patah 12 langkah per detik (`Math.floor(t*12)/12`) sementara kamera tetap halus. Sisi sobek bertepi kasar, sisi gunting lurus. Angka berupa numeral kondensasi tebal di strip kertas yang "dipotong ulang" saat berubah. Pindah adegan dengan sapuan kamera cepat yang menyembunyikan potongan, atau lembar kertas baru yang digeser naik. Serat kertas dibuat sekali lalu ditumpuk dengan `multiply`.
**Cara menjelaskan:** Stabilo sebagai tekanan; kamera mendekat ke bukti.
**Jebakan:** jangan memakai foto, kliping, atau logo media yang nyata. `drop-shadow` dipasang pada grup.
**Berat render:** sedang.
