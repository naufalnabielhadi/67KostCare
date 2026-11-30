# KostCare67

Aplikasi untuk pengelola kos yang mencatat kamar, fasilitas, dan penanganan laporan kerusakan. Browser dan API memakai alamat yang sama. Data contoh tersedia saat server mulai berjalan.

## Menjalankan

Gunakan Node.js LTS versi 22 atau lebih baru dengan npm. Di direktori yang memuat README ini, jalankan:

```sh
npm ci
npm start
```

Buka **http://localhost:3000**. Pada Windows, `START.bat` memeriksa Node dan memasang dependency yang belum tersedia. Instalasi pertama memerlukan akses registry npm. Setelah instalasi, antarmuka, ikon, dan API dapat berjalan lokal. Hentikan server dengan Ctrl+C. Atur `PORT` bila 3000 sudah digunakan.

1. Pilih **Daftar**, masukkan nama pengelola, email fiktif, dan kata sandi minimal delapan karakter.
2. Masuk menggunakan akun tadi. Dashboard menampilkan enam laporan awal. Setiap status memiliki dua laporan.
3. Buka **Data Kamar** untuk membuat kamar, lalu **Data Fasilitas** untuk menambahkan fasilitas di kamar itu.
4. Pilih **Buat Laporan**. Pilihan fasilitas mengikuti kamar. Dari daftar laporan, buka detail, ubah status, atau hapus dengan konfirmasi.
5. Pada Dashboard, cari nomor kamar, nama fasilitas, ID, atau deskripsi. Pilih status atau buka tombol filter kamar dan fasilitas, lalu pilih **Terapkan**. Rekap mengikuti filter aktif.

Akun baru dibuat lewat Register. Akun uji otomatis memakai alamat fiktif dan kata sandi acak per eksekusi. Setiap akun pengelola memiliki akses ke data kos yang sama.

## Struktur

| Lokasi | Isi |
| --- | --- |
| frontend/ | HTML, CSS, modul JavaScript, autentikasi, navigasi dan formulir |
| backend/ | Server Express, rute API, autentikasi, validasi, penyimpanan memori dan seed.json |
| scripts/system-info.sh | Informasi host Linux untuk praktik IaaS |
| tests/api.test.js | Pengujian HTTP termasuk restart proses |
| tests/browser.js | Pengujian browser dan pengambilan screenshot opsional |
| package-lock.json | Versi dependency untuk npm ci |

## Pengujian

```sh
npm test
node tests/browser.js
```

Uji API memakai Node Test Runner. Uji UI memakai Playwright Core dan browser Chrome, Edge, atau Chromium yang terpasang. Tetapkan `CHROME_PATH` bila lokasi executable berbeda. Kedua suite menjalankan server uji pada port sementara dan mengakhirinya sendiri. Untuk menyimpan ulang gambar dokumen dari folder application, jalankan `node tests/browser.js ../documentation`.

## Amazon Linux 2023

Pada host Linux yang sudah diotorisasi, salin folder aplikasi, masuk ke folder tersebut, lalu jalankan:

```bash
bash -n scripts/system-info.sh
bash scripts/system-info.sh
```

Script membaca hostname, waktu lokal zona host, identitas OS, jumlah CPU logis, RAM, dan penggunaan filesystem root. Memerlukan utilitas sistem `hostname`, `date`, `nproc`, `free`, dan `df`. Dokumentasikan spesifikasi serta hasil dari instans yang benar-benar dipakai.

Untuk rencana satu EC2, jalankan Express di loopback dengan reverse proxy HTTPS pada host yang sama. `COOKIE_SECURE=1` mengaktifkan atribut Secure untuk cookie pada deployment HTTPS. `HOST` dapat mengatur alamat listen. Konfigurasi default memakai loopback untuk demo lokal.

## Batas penyimpanan

Server menyalin seed.json ke RAM sekali saat startup. Restart mengembalikan data bisnis ke seed dan menghapus akun serta sesi. Perubahan tidak ditulis kembali ke disk. Sesi berakhir setelah delapan jam atau setelah logout. Gunakan satu proses backend untuk demo agar semua klien mengakses data yang sama.
