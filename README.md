# KostCare67

Prototipe Tugas 11 Komputasi Awan dan Terdistribusi. Pengelola kos dapat melihat riwayat kerusakan per kamar, mengubah status penanganan, serta mengelola kamar dan fasilitas.

## Mulai

Dari folder ini, gunakan Node.js LTS 22 atau lebih baru:

```sh
npm ci
npm start
```

Atau jalankan **START.bat** di Windows. Buka **http://localhost:3000**, pilih **Daftar**, lalu masuk. Anda dapat memakai alamat fiktif untuk demo. Semua akun, sesi, dan perubahan CRUD bersifat sementara. Setelah server dimulai ulang, buat akun kembali. Seed awal memuat 5 kamar, 6 fasilitas, dan 6 laporan.

## Pengujian dan berkas

- `npm test` menjalankan pengujian API, validasi, dan restart.
- `node application/tests/browser.js` menjalankan pengujian browser lokal. Opsi penyimpanan gambar dan konfigurasi browser ada dalam [panduan aplikasi](application/README.md).
- [Spesifikasi](PROJECT_SPEC.md) memuat kontrak data dan batas prototipe. [Pedoman pengembangan](AGENTS.md) menjelaskan pemeriksaan regresi.
- [Ringkasan implementasi](documentation/IMPLEMENTATION_SUMMARY.md) memuat alur, endpoint, hasil uji, bukti visual, dan pekerjaan manual untuk Tugas 11.
- `documentation/wireframes/` berisi delapan screenshot desktop. `documentation/screenshots/` berisi bukti ponsel. `documentation/diagrams/` memuat arsitektur lokal dan rancangan cloud.
- `references/` berisi salinan lokal tiga dokumen sumber. Folder ini berada di luar source code aplikasi.
- `application/` berdiri sendiri sebagai calon repositori GitHub. `KostCare67-source.zip` berisi folder tersebut untuk LMS.

Script IaaS berada di [application/scripts/system-info.sh](application/scripts/system-info.sh). Langkah eksekusi di Amazon Linux 2023 tersedia dalam [README aplikasi](application/README.md).
