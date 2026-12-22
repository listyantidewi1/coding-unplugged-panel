# Cara memasang situs Coding & Computational Thinking

Panduan ini ditujukan untuk tim yang memasang situs di hosting sendiri, misalnya hosting penerbit.

## Yang dibutuhkan

- Hosting statis biasa, misalnya Apache, Nginx, IIS, atau penyimpanan berkas dengan CDN.
- Alamat HTTPS. Situs tetap bisa dibuka lewat HTTP, tetapi fitur pemakaian tanpa internet hanya aktif lewat HTTPS.
- Ruang penyimpanan sekitar 10 MB.

Situs ini tidak membutuhkan basis data, PHP, Node.js, proses *build*, atau aturan *rewrite*. Semua soal diperiksa di peramban, dan tidak ada data murid yang dikirim ke server.

## Langkah pemasangan

1. Ekstrak berkas zip.
2. Unggah seluruh isi folder `coding-unplugged` ke hosting tanpa mengubah susunan foldernya. Situs boleh diletakkan di domain utama, subdomain, atau subfolder, misalnya `https://www.contoh.id/coding/`.
3. Buka alamatnya di peramban. Halaman depan menampilkan daftar aktivitas dari PAUD sampai SMA/SMK.
4. Buka satu aktivitas dengan menambahkan ID-nya, misalnya `https://www.contoh.id/coding/#/paud-08-ayam-tersesat`. Alamat subfolder perlu diakhiri dengan garis miring sebelum tanda `#`.

## Pengaturan server

- Pastikan server mengirim jenis berkas yang benar, yaitu `text/javascript` untuk `.js`, `text/css` untuk `.css`, `font/woff2` untuk `.woff2`, dan `application/manifest+json` untuk `.webmanifest`. IIS biasanya memerlukan tambahan untuk `.woff2` dan `.webmanifest`.
- Kirim `sw.js` dan `index.html` dengan header `Cache-Control: no-cache`, supaya pembaruan situs segera terlihat.
- Bila server memakai *Content Security Policy*, izinkan skrip, gaya, huruf, dan gambar dari alamat situs sendiri (`'self'`), serta gaya sebaris (`style-src 'self' 'unsafe-inline'`) dan gambar `data:`. Mode Halaman Tiruan di aktivitas `sma-51-web-antrean` menjalankan kode JavaScript buatan murid di dalam *iframe* yang terisolasi, sehingga mode itu juga memerlukan `'unsafe-inline'` dan `'unsafe-eval'` di `script-src`. Aktivitas lain tetap berjalan tanpa izin tersebut.

## Memeriksa hasil pemasangan

1. Buka satu aktivitas, lalu mainkan sampai layar hasil muncul.
2. Buka situs lewat HTTPS, tunggu sekitar satu menit, matikan internet, lalu muat ulang halamannya. Situs seharusnya tetap terbuka.
3. Coba di Papan Interaktif Digital (PID) dan di ponsel.

## Memperbarui situs

Ganti semua berkas lama dengan isi zip yang baru. Perangkat yang pernah membuka situs akan mengambil versi baru saat terhubung ke internet.

## Kode QR di buku

Kode QR di buku berisi alamat lengkap situs dan ID aktivitasnya. Bila alamat situs berubah, kode QR harus dibuat ulang sebelum buku dicetak. ID aktivitas tidak pernah berubah, jadi hanya bagian depan alamatnya yang perlu diganti.
