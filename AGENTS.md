# Pedoman pengembangan KostCare67

<!-- postman-cli:installation:start -->
Postman CLI is installed on this device, and can be used for API Engineering work.
<!-- postman-cli:installation:end -->

Baca PROJECT_SPEC.md dan documentation/IMPLEMENTATION_SUMMARY.md sebelum mengubah alur atau kontrak API. Pertahankan tiga entitas bisnis dan satu aktor Pengelola Kos sesuai Tugas 9–10.

## Struktur kerja

- Kerjakan source di application/. Jalankan npm ci dari root proyek atau dari application/.
- backend/store.js menjaga validasi relasi, CRUD, dan agregasi. backend/auth.js menangani akun dan sesi di RAM.
- frontend/ui.js berisi komponen bersama. Gunakan escaping untuk teks data yang dirender sebagai HTML.
- Simpan perubahan di memori. Tambahkan data contoh hanya ke backend/seed.json. Gunakan data fiktif.
- Pertahankan nama status dan filter yang sama di API, UI, dan dokumentasi.

## Verifikasi dan pengumpulan

Jalankan npm test setelah mengubah aturan bisnis. Untuk perubahan UI, jalankan node application/tests/browser.js documentation, periksa gambar yang terdampak, dan perbarui ringkasan. Sebelum mengemas ZIP, periksa file yang diikutsertakan. Dokumen referensi bersifat privat dan disimpan di luar application/.

Publikasi, perubahan resource AWS, dan pengiriman LMS mengikuti otorisasi pengguna. Catat hasil uji dan praktik yang benar-benar dijalankan.
