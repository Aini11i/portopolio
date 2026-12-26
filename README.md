# Aini — Portfolio
Vue 3 + Vite. All project data, images and contact links from the uploaded portfolio have been kept.

## Jalankan di VS Code
1. Extract ZIP ke folder baru. Jangan menimpa folder lama sebelum memeriksa hasilnya.
2. Buka folder `aini-portfolio` di VS Code.
3. Terminal: `npm install` lalu `npm run dev`.
4. Klik URL localhost, lalu klik dua kali untuk memasuki landing page.

## Publikasi
Untuk Vercel atau hosting statis: build command `npm run build`, output directory `dist`. Untuk GitHub Pages, upload isi folder dist setelah build, bukan folder src. Guestbook bersama membutuhkan Worker + binding D1; gunakan `npm run build:worker` dan migrasi drizzle untuk hosting yang sesuai. Guestbook tidak ditampilkan jika API tidak tersedia.

## Mengaktifkan pesan email
Formulir Let's talk menggunakan FormSubmit (bukan mailto). Email penerima berasal dari `email` di src/profile.js. Setelah situs online, kirim satu pesan tes melalui form. Buka email dari FormSubmit, klik Activate Form. Setelah aktif, kirim tes kedua untuk memastikan masuk ke inbox (periksa spam jika perlu). FormSubmit dapat menampilkan CAPTCHA / halaman konfirmasi. Jika menerima token anonim dari FormSubmit, tambahkan `formEndpoint: 'https://formsubmit.co/TOKEN_KAMU'` ke profile.js agar alamat email tidak terlihat di action form. Jangan memasukkan password email atau API key ke frontend. Layanan pihak ketiga memproses pesan pengunjung. Pengiriman email sungguhan belum diuji/diaktifkan oleh pembuat revisi.

## Mengedit
- src/profile.js: data profil, gambar, pendidikan, pengalaman, event, project, sertifikat, link, email.
- src/App.vue: interaksi dan susunan komponen.
- src/style.css: seluruh tema dan layout.
- public/images: semua gambar asli, logo PUMA dari screenshot yang dikirim, logo kampus ditampilkan sebagai crop dari sertifikat yang sudah tersedia.
- Foto profil memakai mask CSS yang dibuat khusus untuk dua foto asli agar wajah tidak dibuat ulang. Jika ganti foto, sesuaikan clip-path dan crop di CSS.
- Foto Moments ditampilkan sebagai satu komposisi zoom yang bergerak bersama saat scroll desktop. HP memakai galeri yang lebih ringan.

## Animasi
GSAP dan Lenis sudah menjadi dependency. Jalankan `npm install` lalu `npm run dev`. Efek scroll portfolio dan carousel memakai sticky section dan reversible progress. Scroll vertikal menggeser kategori aktif secara horizontal sampai akhir, termasuk pada ponsel dengan viewport minimal 480px. Layar sangat pendek dan pengaturan reduced motion memakai carousel biasa dengan tombol samping. Ringkasan kartu pada viewport pendek dipadatkan; detail lengkap tersedia di dialog. Opening tiga tahap dikendalikan oleh scroll, tanpa tombol tambahan. Pengaturan reduced motion dihormati.

## Guestbook / komentar publik
Saat `npm run dev`, komentar tersimpan dalam file lokal `.guestbook.json` (tidak ikut Git). Agar komentar terlihat oleh semua pengunjung pada Vercel, buat database Redis di Upstash, lalu atur dua environment variable **server-side** di Vercel: `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`. Deploy ulang; endpoint `api/guestbook.js` akan memakai Redis. Jangan masukkan token ke src/profile.js atau commit ke Git. Jika backend belum diaktifkan, halaman menampilkan status bahwa komentar publik belum terhubung. Untuk Cloudflare, worker dan skema D1 yang sudah ada tetap tersedia. GitHub Pages statis sendiri tidak dapat menjalankan endpoint.
