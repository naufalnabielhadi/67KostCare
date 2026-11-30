# Spesifikasi KostCare67

**Tujuan.** Pengelola kos mencatat keluhan kerusakan, mengidentifikasi fasilitas beserta kamarnya, dan memantau perubahan status hingga selesai. Penghuni menyampaikan keluhan kepada pengelola di luar aplikasi.

## Kontrak data

| Entitas | Atribut tersimpan | Hubungan |
| --- | --- | --- |
| Kamar | id, nomor, lantai | Satu kamar memiliki banyak fasilitas. Nomor unik setelah spasi tepi dipangkas dan kapitalisasi disamakan. |
| Fasilitas | id, kamarId, nama | Satu fasilitas berada dalam satu kamar dan dapat memiliki banyak laporan. |
| Laporan Kerusakan | id, fasilitasId, deskripsi, tanggalLapor, status | Backend memperoleh kamar melalui fasilitasId. Detail dan daftar menyertakan fasilitas serta kamar. |

ID dihasilkan oleh backend. Lantai adalah bilangan bulat 1–999. Tanggal laporan harus merupakan tanggal kalender dalam bentuk YYYY-MM-DD. Status yang diterima adalah **Belum Ditangani**, **Dalam Penanganan**, dan **Selesai**. Form laporan mengirim kamarId dan fasilitasId untuk dicocokkan. Backend menolak penghapusan induk yang dirujuk dan perpindahan fasilitas yang sudah mempunyai laporan.

## Alur dan akses

Register → Login → Dashboard. Pengelola dapat mengelola tiga entitas, mencari dan memfilter laporan, memeriksa detail, serta keluar. Rekap Dashboard dan daftar di bawahnya mengikuti filter yang sama. Perubahan berlaku untuk semua pengelola pada proses yang sama.

## Batas implementasi

Frontend menggunakan HTML, CSS, Bootstrap 5, Bootstrap Icons, dan JavaScript tanpa framework. Satu proses Express menyediakan aset lokal serta REST API berbasis HTTP dan JSON. seed.json memasok data awal. Semua perubahan, akun, dan sesi berada di memori.

Arsitektur dua backend di soal alokasi VM Tugas 10 merupakan studi pembagian beban. Target aplikasi KostCare67 tetap satu proses backend. Replikasi data aktif, proxy HTTPS, EC2, dan deployment eksternal berada di luar implementasi lokal.

## Kriteria penerimaan

- CRUD dan validasi melewati endpoint koleksi serta ID; hasil dapat dibaca kembali melalui HTTP.
- Pencarian, status, kamar, dan fasilitas dapat digabung. Daftar dan rekap menghasilkan jumlah yang konsisten.
- Pengujian restart memakai dua proses Node berturut-turut. Proses kedua membaca seed asli dan menolak sesi lama.
- Akun menyimpan hash scrypt dengan salt acak. API publik hanya mengembalikan profil aman saat ada sesi aktif.
- Layout mendukung desktop dan ponsel. Form memvalidasi masukan, penghapusan memakai konfirmasi, dan kesalahan API terlihat di UI.
- Bukti visual berasal dari browser yang membuka server berjalan. Dokumentasi membedakan demo lokal, rancangan EC2, dan hasil praktik EC2.
