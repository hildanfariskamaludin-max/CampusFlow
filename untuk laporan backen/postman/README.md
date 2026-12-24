# Postman Collection CampusFlow

Folder ini berisi file pengujian endpoint backend CampusFlow yang siap diimpor ke Postman.

## Isi Folder

| File | Keterangan |
|---|---|
| `CampusFlow.postman_collection.json` | Collection Postman berisi 29 request dan 58 assertion, termasuk pengujian positif dan negatif. |
| `CampusFlow.postman_environment.json` | Environment lokal dengan variabel `baseUrl`. |

## Cara Menggunakan

1. Pastikan MySQL berjalan dan backend sudah aktif di `http://localhost:5000`.
2. Buka Postman, lalu klik **Import**.
3. Impor `CampusFlow.postman_collection.json` dan `CampusFlow.postman_environment.json`.
4. Pilih environment **CampusFlow Local** di pojok kanan atas Postman.
5. Buka collection **CampusFlow Backend - Pengujian Lengkap**, klik **Run**, lalu klik **Start run**.
6. Jalankan request sesuai urutan folder. Collection akan membuat akun uji dan tugas secara otomatis, lalu menghapus tugas yang dibuat di akhir pengujian.

> Collection menggunakan variabel collection (`baseUrl`, `cfOwnerToken`, `cfOtherToken`, `cfTaskId`, dan lainnya). Nilai token diisi otomatis dari response request sebelumnya; token tidak disimpan di file collection. Email dan password yang digunakan adalah data uji yang dibuat otomatis, bukan kredensial asli.

## Cakupan Pengujian

| Folder | Cakupan |
|---|---|
| `00 - Health Check` | Koneksi API dan database |
| `01 - Autentikasi dan Kasus Negatif Auth` | Registrasi, login valid, login gagal, request tanpa token, token tidak valid, akun pembanding |
| `02 - Manajemen Tugas (Akun Utama)` | Membuat, melihat daftar, detail, dan mengubah tugas |
| `03 - Hak Akses dan Data Akun Lain` | Akses detail, ubah, hapus, dan daftar tugas memakai token akun lain |
| `04 - Finish dan Hapus Tugas (Akun Utama)` | Menyelesaikan dan menghapus tugas milik akun utama |
| `05 - Profil Pengguna` | Menampilkan dan mengubah profil |
| `04 - Lampiran Tugas` | Upload, download, dan pembatasan akses lampiran gambar |
| `05 - Profil Pengguna` | Menampilkan dan mengubah profil |
| `06 - Validasi Input (Negatif)` | Validasi email non-Gmail dan tugas tanpa `subject` |
| `07 - Logout dan Revokasi Token` | Logout dan penolakan token revoked |

## Hasil Pengujian

Collection telah dijalankan menggunakan Postman Collection Runner dan Newman dengan hasil:

- **29 request**
- **58 assertion**
- **58 passed, 0 failed, 0 error**

## Menjalankan dengan Newman (Opsional)

```bash
npx newman run "untuk laporan backen/postman/CampusFlow.postman_collection.json" \
  -e "untuk laporan backen/postman/CampusFlow.postman_environment.json"
```

Data akun uji dibuat otomatis dengan alamat unik `postman.owner.<suffix>@gmail.com` dan `postman.other.<suffix>@gmail.com`, sehingga collection dapat dijalankan berulang tanpa bentrok data.
