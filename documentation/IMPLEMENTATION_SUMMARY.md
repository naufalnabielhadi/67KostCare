# Implementasi KostCare67 untuk Tugas 11

Pengelola kos dapat mendaftarkan akun, mencatat keluhan penghuni, dan memantau penanganannya hingga selesai. Implementasi lokal mencakup semua operasi CRUD pada rancangan Tugas 9 dan tiga halaman yang dikomitmenkan di Tugas 10. Dataset demo berisi 5 kamar, 6 fasilitas, dan 6 laporan. Setiap status memiliki 2 laporan pada kondisi awal.

## Stack dan arsitektur aktual

| Komponen | Implementasi |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript ES modules, Fetch API dan elemen dialog native |
| UI lokal | Bootstrap 5.3.9 dan Bootstrap Icons 1.13.2 dari npm |
| Runtime teruji | Node.js v26.13.1 LTS dan npm 11.1.0 pada Windows |
| Backend | Express 5.3.0 menyajikan aset frontend dan REST API pada origin yang sama |
| Penyimpanan | seed.json dibaca saat startup; CRUD berjalan dalam memori satu proses |
| Autentikasi | scrypt dan salt acak per akun; token sesi acak di cookie HttpOnly, SameSite=Strict; kedaluwarsa 8 jam |
| Pengujian | Node Test Runner, HTTP fetch, Playwright Core 1.65.1, Chrome headless |
| Praktik host | Bash untuk sistem Linux; pemeriksaan sintaks menggunakan Git Bash |

Browser meminta HTML, stylesheet, ikon, dan modul JS dari Express. Setelah login, browser mengirim cookie sesi bersama permintaan HTTP ke /api/. Backend memvalidasi masukan, menelusuri hubungan antarentitas, dan mengirim JSON. Seed hanya dibaca untuk menginisialisasi memori. Seluruh akun pengelola berbagi data operasional yang sama selama proses berjalan.

## Desain visual dan elemen bersama

| Elemen Tugas 11 | Pilihan dalam aplikasi |
| --- | --- |
| Warna utama | Hijau gelap `#12383B` untuk sidebar dan panel identitas. Teal `#137365` untuk aksi utama dan tautan. |
| Warna sekunder | Mint `#93D8BA` untuk aksen merek; dasar halaman `#F5F7F5`, kartu putih, teks `#172F32`. |
| Font utama | Segoe UI dengan fallback Roboto, Arial, sans-serif. |
| Font sekunder | Consolas dengan fallback Courier New, monospace untuk ID serta nomor kamar di tabel desktop. |
| Status | Belum Ditangani memakai teks `#8A540C` pada `#FBEFDA`; Dalam Penanganan `#2E6091` pada `#E6EFFA`; Selesai `#17634D` pada `#DFF1E7`. Setiap badge memuat nama status. |
| Komponen yang dipakai ulang | Identitas merek, sidebar, header akun, kartu rekap, panel daftar, tabel, kolom pencarian, dropdown filter, lencana status, tombol berikon, dialog, label input, pemberitahuan, dan konfirmasi hapus. |
| Tata letak | Login dan Register memakai panel identitas kiri dan formulir kanan. Dashboard mempertahankan sidebar, tiga kartu status, filter, serta daftar laporan. Pada ponsel, sidebar menjadi menu dan baris laporan menjadi kartu. |

## Alur navigasi dan status fitur

| Use case | Alur yang tersedia | Status |
| --- | --- | --- |
| Registrasi | Login → Daftar → nama, email, kata sandi → Daftar → Login | Terimplementasi |
| Masuk | Login → email dan kata sandi → Masuk → Dashboard | Terimplementasi |
| Memantau laporan | Dashboard → kartu tiga status dan daftar laporan → Detail | Terimplementasi |
| Mengelola kamar | Data Kamar → Tambah kamar atau Ubah → Simpan; Hapus → konfirmasi | Terimplementasi |
| Mengelola fasilitas | Data Fasilitas → Tambah fasilitas atau Ubah → pilih kamar dan nama → Simpan; Hapus → konfirmasi | Terimplementasi |
| Mencatat keluhan | Sidebar atau daftar → Buat laporan → pilih kamar lalu fasilitas → isi deskripsi, tanggal, status → Simpan | Terimplementasi |
| Mencari dan memfilter | Dashboard atau Laporan Kerusakan → kata kunci dan status; tombol filter untuk kamar dan fasilitas → Terapkan → Hapus filter untuk kembali | Terimplementasi |
| Memperbarui laporan | Daftar → Detail → Ubah laporan, atau tombol Ubah langsung → Simpan | Terimplementasi |
| Menghapus laporan | Daftar → Hapus → Batal atau Hapus untuk konfirmasi | Terimplementasi |
| Keluar | Sidebar → Keluar → sesi dicabut → Login | Terimplementasi |

Pencarian mencocokkan teks pada nomor kamar, nama fasilitas, ID laporan, atau deskripsi tanpa membedakan kapitalisasi. Daftar mengurutkan tanggal terbaru lebih dahulu. Filter aktif berlaku pula pada tiga kartu Dashboard. Perubahan dari pengelola lain terlihat setelah data dimuat ulang.

## Model dan integritas

| Entitas | Atribut yang disimpan | Validasi |
| --- | --- | --- |
| Kamar | id, nomor, lantai | Nomor wajib dan unik. Lantai bilangan bulat 1–999. Penghapusan diblokir selama masih memiliki fasilitas. |
| Fasilitas | id, kamarId, nama | Nama wajib. Kamar harus ada. Laporan yang merujuk fasilitas mencegah penghapusan maupun perpindahan kamar. |
| Laporan Kerusakan | id, fasilitasId, deskripsi, tanggalLapor, status | Tanggal kalender valid dalam format YYYY-MM-DD, deskripsi wajib, status sesuai tiga pilihan. Backend mencocokkan kamar dan fasilitas yang dikirim formulir. |

Relasi adalah **Kamar 1:N Fasilitas** dan **Fasilitas 1:N Laporan Kerusakan**. Sebagai contoh, laporan L01 menyimpan F01. Backend mengikuti F01 ke K01 dan menampilkan Kipas angin di kamar 101. Nomor kamar terbaru tetap konsisten dalam detail dan daftar karena keduanya dihitung dari rujukan yang sama.

## Kontrak REST API

Semua rute data bisnis memerlukan sesi aktif. POST dan PUT menerima JSON. Nilai lantai dikirim sebagai angka. PUT mengganti seluruh atribut bisnis yang dapat disunting. ID berasal dari server. Respons daftar berupa array, respons detail berupa objek. Kesalahan menggunakan bentuk `{"error":"pesan dalam bahasa Indonesia"}`.

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| POST | /api/auth/register | Menerima nama, email, password. Membuat akun dan mengembalikan nama serta email dengan 201. |
| POST | /api/auth/login | Memverifikasi email dan password, memasang cookie, serta mengembalikan profil. |
| GET | /api/auth/me | Profil sesi aktif atau null untuk pengunjung. |
| POST | /api/auth/logout | Mencabut token dan membersihkan cookie. Respons 204. |
| GET, POST | /api/kamar | Daftar atau buat kamar (nomor, lantai). |
| GET, PUT, DELETE | /api/kamar/:id | Detail, ubah, atau hapus kamar. |
| GET, POST | /api/fasilitas | Daftar atau buat fasilitas (kamarId, nama). |
| GET, PUT, DELETE | /api/fasilitas/:id | Detail, ubah, atau hapus fasilitas. |
| GET, POST | /api/laporan | Daftar gabungan atau buat laporan (kamarId untuk validasi, fasilitasId, deskripsi, tanggalLapor, status). |
| GET, PUT, DELETE | /api/laporan/:id | Detail gabungan, ubah, atau hapus laporan. |
| GET | /api/ringkasan | Total dan perStatus untuk seluruh hasil yang cocok. |

GET /api/laporan dan GET /api/ringkasan menerima `q`, `kamarId`, `fasilitasId`, serta `status`. Contoh `/api/ringkasan?kamarId=K01&fasilitasId=F01` menghasilkan total 1 dengan status Dalam Penanganan pada seed awal. Kode respons utama adalah 200, 201, 204, 400 (validasi), 401 (autentikasi), 404 (data atau endpoint), dan 409 (duplikat atau relasi yang memblokir).

## Hasil pengujian

| Pemeriksaan | Cara dan hasil |
| --- | --- |
| Instalasi dan start | npm ci dari root memasang dependency aplikasi. npm start menjalankan Express pada port 3000. Permintaan HTTP ke halaman utama mengembalikan 200. |
| Paket LMS | ZIP berisi 22 berkas aplikasi dan lolos pemeriksaan integritas arsip. Pada salinan hasil ekstraksi di direktori sementara, npm ci memasang 69 paket dan seluruh 11 skenario API lulus. Ketiga DOCX referensi memiliki hash identik dengan berkas asli dan berada di luar ZIP. |
| API dan aturan bisnis | 11 skenario Node Test Runner lulus. Mencakup aset lokal, registrasi, login, logout, penolakan sesi, validasi akun, CRUD tiga entitas, tanggal kabisat, status, rujukan, pencarian, filter gabungan, rekap, 404, serta JSON rusak. |
| Restart aktual | Pengujian menghentikan proses Node pertama dan menyalakan proses kedua. Cookie dan akun lama kehilangan akses; daftar kamar kembali identik dengan seed. |
| UI desktop | Chrome 158.0.8127.88 menjalankan Register → Login, CRUD tiga entitas, detail, perubahan status, filter kata kunci dan status, filter kamar dan fasilitas, konfirmasi atau batal hapus, lalu Logout. Rekap filter K01/F01 terbaca 0, 1, 0. Seluruh assertion lulus. |
| UI responsif | Dashboard, navigasi menu dan perpindahan ke Data Kamar berjalan pada lebar 768, 390, dan 320 px. Pengujian memeriksa lebar dokumen; halaman Dashboard muat pada ketiga viewport. Ini emulasi ukuran layar Chrome desktop. |
| Console dan terminal | Pada alur browser yang lulus, 0 error console, 0 exception JavaScript, dan 0 respons HTTP 5xx. Server menyelesaikan start dan suite HTTP tanpa exception aplikasi. |
| Bash | bash -n lulus menggunakan Git Bash. Lingkungan Windows ini tidak menyediakan distribusi Linux/WSL. Output metrik pada Amazon Linux 2023 masih perlu dibuktikan di instans praktik. |

Uji API dapat diulang lewat `npm test` dari root. Perintah `node application/tests/browser.js documentation` menjalankan ulang alur UI di server terisolasi dan menyimpan screenshot baru. Sandi pengujian dibuat acak. Bukti desktop diambil pada 1440 × 1024 px dengan skala 1.

## Bukti visual untuk Word

| Berkas | Keterangan |
| --- | --- |
| [01-login.png](wireframes/01-login.png) | Form masuk dan panel identitas aplikasi. |
| [02-register.png](wireframes/02-register.png) | Nama pengelola, email, dan kata sandi untuk pendaftaran. |
| [03-dashboard.png](wireframes/03-dashboard.png) | Enam laporan awal, tiga kartu rekap, pencarian dan status. |
| [04-kamar.png](wireframes/04-kamar.png) | Daftar kamar beserta lantai dan tombol CRUD. |
| [05-fasilitas.png](wireframes/05-fasilitas.png) | Inventaris fasilitas dengan kamar rujukan masing-masing. |
| [06-laporan.png](wireframes/06-laporan.png) | Daftar gabungan sebelum filter diterapkan. |
| [07-form-laporan.png](wireframes/07-form-laporan.png) | Dialog membuat laporan dengan contoh pilihan kamar 101 dan Kipas angin. |
| [08-detail-laporan.png](wireframes/08-detail-laporan.png) | Detail L01, kamar, fasilitas, tanggal, deskripsi, dan status. |
| [dashboard-ponsel.png](screenshots/dashboard-ponsel.png) | Dashboard pada 390 × 844 px dengan tata letak kartu laporan. |

## Arsitektur cloud untuk pembahasan tugas

- [Arsitektur lokal](diagrams/01-arsitektur-lokal.png) menunjukkan komponen yang sudah dijalankan.
- [Target satu EC2](diagrams/02-target-ec2.png) menunjukkan rancangan demonstrasi dengan Security Group, reverse proxy, Express, serta seed dan memori.
- [Usulan tiga lapisan](diagrams/03-usulan-tiga-lapisan.png) menunjukkan skenario evaluasi dengan frontend redundan lintas Availability Zone, jalur API dan satu backend aktif, serta lapisan data logis di memori. Kapasitas, biaya, dan waktu pemulihan perlu diukur pada lingkungan nyata.

| Masalah pada satu instans | Dampak dan justifikasi usulan |
| --- | --- |
| Kegagalan host atau zona | Frontend dan API pada satu host dapat terhenti bersamaan. Penempatan frontend di dua zona dengan pemeriksaan kesehatan dapat mempertahankan penyajian UI dari target sehat. Backend tunggal tetap merupakan titik kegagalan untuk operasi data. |
| Antrean saat trafik naik | Aset statis dan API bersaing memakai CPU dan jaringan pada satu host. Target group terpisah dan Auto Scaling frontend memungkinkan penambahan kapasitas aset saat trafik bertambah. Latensi API tetap perlu diukur sebelum mengubah ukuran backend. |
| Data dan sesi hilang atau berbeda antarproses | Restart menghapus perubahan, sedangkan dua penulis di memori masing-masing dapat menghasilkan riwayat berbeda. Satu backend aktif menjaga satu sumber data selama demo. Redundansi frontend tidak memulihkan data yang hilang; pemulihan dari seed hanya mengembalikan contoh awal. |

## Keterbatasan dan intervensi manual

Prototipe menggunakan HTTP lokal dan satu proses. Penyimpanan permanen, sinkronisasi lintas backend, serta deployment HTTPS belum tersedia di lingkungan ini. Pengelola berbagi hak akses yang sama. Register terbuka untuk demonstrasi. Aplikasi belum diuji pada perangkat fisik, Safari, atau Firefox.

Untuk menyelesaikan bukti IaaS, kelompok perlu mengotorisasi tindakan AWS, menentukan region/tipe instans/kapasitas sesuai anggaran, menjalankan script pada Amazon Linux 2023, dan mendokumentasikan hasil beserta terminasi resource. Bukti akses dua perangkat melalui cloud memerlukan instans yang dapat dijangkau. Publikasi GitHub dan pengiriman ZIP ke LMS memerlukan otorisasi serta akses kelompok. Referensi Word tetap disimpan lokal. Penyusunan lembar jawaban, kontribusi anggota, dan tanda tangan dilakukan pada tahap dokumen.
