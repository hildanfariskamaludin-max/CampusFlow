# LAPORAN PENGUJIAN BACKEND CAMPUSFLOW MENGGUNAKAN POSTMAN

**Mata Kuliah:** Mobile Multi Platform  
**Nama:** ______________________________  
**NIM:** ______________________________  
**Kelas:** ______________________________  
**Dosen:** ______________________________

---

## BAB I PENDAHULUAN

### 1.1 Latar Belakang

CampusFlow adalah aplikasi mobile pengelola tugas mahasiswa yang dilengkapi backend REST API. Backend berfungsi menangani autentikasi pengguna, pengelolaan tugas, dan profil pengguna. Untuk memastikan backend berjalan sesuai kebutuhan, dilakukan pengujian endpoint menggunakan Postman.

Postman digunakan karena dapat mengirim request HTTP dengan metode GET, POST, PATCH, dan DELETE, mengatur body JSON, menambahkan Bearer Token, serta menampilkan status code dan response body secara jelas. Pengujian tidak hanya mencakup skenario berhasil, tetapi juga skenario gagal seperti login dengan password salah, request tanpa token, dan akses data milik akun lain.

Seluruh skenario pengujian dikemas dalam Postman Collection `CampusFlow.postman_collection.json` agar dapat dijalankan ulang secara berurutan melalui Collection Runner atau Newman. Collection tersebut berisi 24 request dengan 48 assertion.

### 1.2 Tujuan Pengujian

1. Memastikan backend dapat terhubung dengan database MySQL.
2. Menguji fitur registrasi, login, dan verifikasi token JWT.
3. Menguji operasi CRUD tugas, yaitu membuat, melihat, mengubah, menyelesaikan, dan menghapus tugas.
4. Menguji fitur profil pengguna.
5. Menguji skenario negatif, yaitu login gagal, request tanpa token, token tidak valid, validasi input, dan akses data milik akun lain.
6. Memastikan response dan status code sesuai dengan kebutuhan aplikasi.

### 1.3 Manfaat Pengujian

- Memastikan setiap endpoint backend berfungsi sebelum digunakan oleh aplikasi mobile.
- Mengetahui format request dan response yang benar.
- Mendokumentasikan hasil pengujian sebagai bukti implementasi backend.
- Memudahkan pencarian kesalahan ketika aplikasi mobile mengalami kendala saat terhubung ke backend.
- Menyediakan collection yang dapat dijalankan ulang untuk regresi setelah backend diubah.

### 1.4 Lingkungan Pengujian

| Komponen | Keterangan |
|---|---|
| Backend | Node.js, Express.js 5, JavaScript ES Modules |
| Database | MySQL/MariaDB melalui Laragon |
| Autentikasi | JWT Bearer Token |
| Password | Hash menggunakan bcrypt |
| Tools pengujian | Postman Desktop (Collection Runner) dan Newman |
| Base URL | `http://localhost:5000/api` |
| Akun uji | Data uji yang dibuat otomatis oleh Postman Collection |
| File collection | `postman/CampusFlow.postman_collection.json` dan `postman/CampusFlow.postman_environment.json` |

---

## BAB II GAMBARAN UMUM BACKEND

### 2.1 Arsitektur Backend

```text
Postman / Aplikasi Mobile
          |
          v
   Express REST API
   (http://localhost:5000/api)
          |
          v
    MySQL Database
    Database: campusflow
```

Backend menggunakan Express.js dengan prefix `/api`. Setiap endpoint tugas dan profil memerlukan **Bearer Token** yang diperoleh dari login atau registrasi.

### 2.2 Struktur Utama Backend

```text
backend/
├── src/
│   ├── config/         # environment dan koneksi database
│   ├── controllers/    # auth, task, profile
│   ├── middleware/     # autentikasi JWT, upload lampiran, dan error handler
│   ├── models/         # query database users dan tasks
│   ├── routes/         # endpoint auth, tasks (termasuk lampiran), profile
│   ├── services/       # logika bisnis dan penyimpanan lampiran
│   └── validators/     # validasi request
├── tests/
├── uploads/            # penyimpanan runtime lampiran tugas (tidak masuk git)
├── .env.example
└── package.json
```

### 2.3 Skema Database

Database `campusflow` memiliki tiga tabel utama:

| Tabel | Primary Key | Field Utama | Foreign Key |
|---|---|---|---|
| `users` | `id` | `full_name`, `student_id`, `email`, `password`, `avatar_url`, `created_at`, `updated_at` | - |
| `tasks` | `id` | `subject`, `date`, `time`, `notes`, `status`, `reminder`, `attachment_url`, `created_at`, `updated_at` | `user_id` → `users.id` |
| `notifications` | `id` | `task_id`, `user_id`, `reminder_option`, `scheduled_at`, `status`, `created_at`, `updated_at` | `task_id` → `tasks.id`, `user_id` → `users.id` |

Relasi antartabel:

- Satu pengguna dapat memiliki banyak tugas (`users` 1 : N `tasks`).
- Satu pengguna dapat memiliki banyak jadwal pengingat (`users` 1 : N `notifications`).
- Satu tugas dapat memiliki banyak catatan jadwal pengingat (`tasks` 1 : N `notifications`).
- Seluruh foreign key menggunakan `ON DELETE CASCADE`.

Tabel `notifications` menyimpan metadata jadwal pengingat, sedangkan pengiriman notifikasi lokal tetap dijalankan di perangkat melalui Expo Notifications.

![Gambar 1. ERD Final CampusFlow](erd.png)

### 2.4 Daftar Endpoint

| No | Method | Endpoint | Fungsi |
|---|---|---|---|
| 1 | GET | `/api/health` | Mengecek koneksi API dan database |
| 2 | POST | `/api/auth/register` | Registrasi akun |
| 3 | POST | `/api/auth/login` | Login dan memperoleh token JWT |
| 4 | GET | `/api/auth/me` | Mengambil data pengguna yang sedang login |
| 5 | GET | `/api/tasks` | Menampilkan daftar tugas |
| 6 | POST | `/api/tasks` | Membuat tugas baru |
| 7 | GET | `/api/tasks/:id` | Menampilkan detail tugas |
| 8 | PATCH | `/api/tasks/:id` | Mengubah tugas |
| 9 | PATCH | `/api/tasks/:id/finish` | Menyelesaikan tugas |
| 10 | DELETE | `/api/tasks/:id` | Menghapus tugas selesai |
| 11 | POST | `/api/tasks/:id/attachment` | Upload atau ganti lampiran gambar tugas |
| 12 | GET | `/api/tasks/:id/attachment` | Mengambil lampiran gambar milik tugas sendiri |
| 13 | GET | `/api/profile` | Menampilkan profil |
| 14 | PATCH | `/api/profile` | Mengubah profil |

Endpoint lampiran tugas menggunakan autentikasi JWT dan hanya dapat diakses oleh pemilik tugas. Upload menerima gambar JPEG, PNG, atau WebP dengan batas ukuran default 2 MB; file disimpan di `backend/uploads/tasks/` dan tidak disajikan sebagai file statis publik. Lampiran juga dihapus ketika tugas dihapus.

---

## BAB III PENGUJIAN MENGGUNAKAN POSTMAN

### 3.1 Persiapan Pengujian

1. Menjalankan MySQL melalui Laragon.
2. Menerapkan schema database `campusflow`.
3. Menjalankan backend dengan perintah:

   ```bash
   cd backend
   npm run dev
   ```

4. Membuka Postman dan menggunakan base URL `http://localhost:5000/api`.
5. Menggunakan Bearer Token pada endpoint yang membutuhkan autentikasi.
6. Mengimpor collection `postman/CampusFlow.postman_collection.json` beserta environment `postman/CampusFlow.postman_environment.json`.
7. Menjalankan collection melalui **Collection Runner** atau Newman. Collection membuat akun uji unik (`postman.owner.*@gmail.com` dan `postman.other.*@gmail.com`), menyimpan token ke variabel collection secara otomatis, lalu menghapus tugas uji di akhir pengujian.

Collection dapat dijalankan ulang tanpa bentrok data karena akun uji memakai suffix unik setiap eksekusi. Hasil eksekusi lengkap ditunjukkan pada subbab 3.8.

### 3.2 Pengujian Health Check

- Method: **GET**
- URL: `http://localhost:5000/api/health`
- Authorization: tidak diperlukan
- Hasil: **200 OK**
- Response: `{"success":true,"message":"CampusFlow API is running","data":{"database":"connected"}}`

Pengujian ini memastikan backend berjalan dan database berhasil terhubung.

![Gambar 2. Pengujian health check](<healt.png>)

### 3.3 Pengujian Registrasi Akun

- Method: **POST**
- URL: `http://localhost:5000/api/auth/register`
- Body JSON: `fullName`, `email`, `password`
- Hasil: **201 Created**
- Response: `Account registered successfully` serta data pengguna dan token JWT.

![Gambar 3. Pengujian registrasi akun](<registrasi akun.png>)

### 3.4 Pengujian Login

- Method: **POST**
- URL: `http://localhost:5000/api/auth/login`
- Body JSON: `email` dan `password`
- Hasil: **200 OK**
- Response: `Login successful` serta data pengguna dan token JWT.

![Gambar 4. Pengujian login](<pengujian login.png>)

### 3.5 Pengujian Verifikasi Token JWT

- Method: **GET**
- URL: `http://localhost:5000/api/auth/me`
- Authorization: **Bearer Token** hasil login
- Hasil: **200 OK**
- Response: `Authenticated user retrieved` beserta data pengguna yang sedang login.

![Gambar 5. Pengujian verifikasi token JWT](<barer token login.png>)

### 3.6 Pengujian Manajemen Tugas

#### 3.6.1 Membuat Tugas

- Method: **POST**
- URL: `http://localhost:5000/api/tasks`
- Authorization: **Bearer Token**
- Body JSON:

  ```json
  {
    "subject": "Mobile Multi Platform",
    "date": "2026-12-25",
    "time": "09:30",
    "notes": "Belajar REST API",
    "reminder": "twoDays"
  }
  ```

- Hasil: **201 Created**
- Response: `Task created successfully` dengan `id` tugas `8` dan status `active`.

![Gambar 6. Pengujian membuat tugas](<buat task.png>)

#### 3.6.2 Menampilkan Detail Tugas

- Method: **GET**
- URL: `http://localhost:5000/api/tasks/9`
- Authorization: **Bearer Token**
- Hasil: **200 OK**
- Response: `Task retrieved successfully` dengan data tugas ID `9` berjudul `Tugas Uji Postman`.

![Gambar 7. Pengujian detail tugas](<detail tugas.png>)

#### 3.6.3 Mengubah Tugas

- Method: **PATCH**
- URL: `http://localhost:5000/api/tasks/9`
- Authorization: **Bearer Token**
- Body JSON: mengubah `subject`, `notes`, dan `reminder` menjadi `threeDays`.
- Hasil: **200 OK**
- Response: `Task updated successfully` dan data tugas yang sudah diperbarui.

![Gambar 8. Pengujian edit tugas](<edit task.png>)

#### 3.6.4 Menyelesaikan Tugas

- Method: **PATCH**
- URL: `http://localhost:5000/api/tasks/9/finish`
- Authorization: **Bearer Token**
- Body: tidak ada
- Hasil: **200 OK**
- Response: `Task marked as finished` dengan status berubah menjadi `finished`.

![Gambar 9. Pengujian finish tugas](<finish task.png>)

#### 3.6.5 Menghapus Tugas

- Method: **DELETE**
- URL: `http://localhost:5000/api/tasks/9`
- Authorization: **Bearer Token**
- Hasil: **200 OK**
- Response: `Task deleted successfully`.
- Catatan: penghapusan hanya diizinkan untuk tugas yang sudah berstatus `finished`.

![Gambar 10. Pengujian hapus tugas](<hapus task.png>)

### 3.7 Pengujian Profil Pengguna

#### 3.7.1 Menampilkan Profil

- Method: **GET**
- URL: `http://localhost:5000/api/profile`
- Authorization: **Bearer Token**
- Hasil: **200 OK**
- Response: `Profile retrieved successfully` dengan data pengguna `admin`.

![Gambar 11. Pengujian menampilkan profil](<tes profil.png>)

#### 3.7.2 Mengubah Profil

- Method: **PATCH**
- URL: `http://localhost:5000/api/profile`
- Authorization: **Bearer Token**
- Body JSON:

  ```json
  {
    "fullName": "Admin CampusFlow",
    "studentId": "20260001"
  }
  ```

- Hasil: **200 OK**
- Response: `Profile updated successfully` dengan `fullName` dan `studentId` yang sudah berubah.

![Gambar 12. Pengujian update profil](<update frofil.png>)

### 3.8 Pengujian Kasus Negatif dan Hak Akses

Selain skenario berhasil, dilakukan pengujian kasus negatif dan pemeriksaan hak akses menggunakan Postman Collection Runner. Collection berisi **24 request** dengan **48 assertion**; seluruh assertion lulus (**48 passed, 0 failed, 0 error**). Pengujian ini mencakup login gagal, request tanpa token, token tidak valid, akses data milik akun lain, dan validasi input.

![Gambar 13. Ringkasan hasil Collection Runner 24 request dan 48 assertion lulus](<hasil pengujian postman.png>)

#### 3.8.1 Login Gagal (Password Salah)

- Method: **POST**
- URL: `http://localhost:5000/api/auth/login`
- Body JSON: email akun uji dan password yang salah
- Hasil: **401 Unauthorized**
- Response:

  ```json
  {
    "success": false,
    "message": "Invalid email or password"
  }
  ```

- Pengujian: 2/2 assertion lulus. Login tidak menghasilkan token dan permintaan ditolak.

![Gambar 14. Pengujian login gagal dengan password salah](<login gagal.png>)

#### 3.8.2 Request Tanpa Token

- Method: **GET**
- URL: `http://localhost:5000/api/tasks`
- Authorization: tidak dikirim
- Hasil: **401 Unauthorized**
- Response:

  ```json
  {
    "success": false,
    "message": "Authentication required"
  }
  ```

- Pengujian: 2/2 assertion lulus. Endpoint yang dilindungi middleware JWT tidak dapat diakses tanpa token.
- Variasi lain yang juga diuji dalam collection: `GET /api/profile` tanpa token menghasilkan **401** dengan pesan `Authentication required`, sedangkan `GET /api/auth/me` dengan token tidak valid menghasilkan **401** dengan pesan `Invalid authentication token`.

![Gambar 15. Pengujian request tanpa token](<request tanpa token.png>)

#### 3.8.3 Akses Data Milik Akun Lain

Pengujian ini menggunakan dua akun uji: akun utama (pemilik tugas) dan akun pembanding. Akun utama membuat tugas aktif, kemudian akun pembanding mencoba mengakses tugas tersebut menggunakan Bearer Token miliknya sendiri.

| Skenario Akun Pembanding | Request | Hasil |
|---|---|---|
| Melihat detail tugas akun utama | `GET /api/tasks/:id` | **404 Not Found** — `Task not found` |
| Mengubah tugas akun utama | `PATCH /api/tasks/:id` | **404 Not Found** — `Task not found` |
| Menghapus tugas akun utama | `DELETE /api/tasks/:id` | **404 Not Found** — `Task not found` |
| Melihat daftar tugas | `GET /api/tasks` | **200 OK** — daftar kosong, tidak memuat tugas akun utama |

Setelah percobaan tersebut, akun utama mengambil kembali detail tugasnya dan data tugas tetap tidak berubah. Dengan demikian, pemeriksaan kepemilikan data berjalan sesuai hak akses pengguna.

![Gambar 16. Pengujian akses data milik akun lain](<akses data akun lain.png>)

#### 3.8.4 Validasi Input

- `POST /api/auth/register` dengan email bukan Gmail (`validasi@example.com`) menghasilkan **400 Bad Request** dengan pesan `Use a Gmail address (@gmail.com)`.
- `POST /api/tasks` tanpa field `subject` menghasilkan **400 Bad Request** dengan pesan `Subject is required`.

Kedua pengujian validasi tersebut juga termasuk dalam Postman Collection dan lulus pada Collection Runner.

---

## BAB IV HASIL PENGUJIAN

| No | Fitur yang Diuji | Method | Endpoint | Status | Hasil |
|---|---|---|---|---|---|
| 1 | Health check | GET | `/api/health` | 200 OK | Backend dan database terhubung |
| 2 | Registrasi akun | POST | `/api/auth/register` | 201 Created | Akun berhasil dibuat dan token diterima |
| 3 | Login | POST | `/api/auth/login` | 200 OK | Login berhasil dan token diterima |
| 4 | Logout dan revokasi token | POST | `/api/auth/logout` | 200 OK | Token aktif dicabut dan request berikutnya ditolak |
| 5 | Verifikasi token | GET | `/api/auth/me` | 200 OK | Data pengguna berhasil diambil |
| 4 | Verifikasi token | GET | `/api/auth/me` | 200 OK | Data pengguna berhasil diambil |
| 5 | Membuat tugas | POST | `/api/tasks` | 201 Created | Tugas berhasil dibuat |
| 6 | Detail tugas | GET | `/api/tasks/9` | 200 OK | Detail tugas berhasil diambil |
| 7 | Edit tugas | PATCH | `/api/tasks/9` | 200 OK | Data tugas berhasil diperbarui |
| 8 | Finish tugas | PATCH | `/api/tasks/9/finish` | 200 OK | Status tugas menjadi `finished` |
| 9 | Hapus tugas | DELETE | `/api/tasks/9` | 200 OK | Tugas berhasil dihapus |
| 10 | Lihat profil | GET | `/api/profile` | 200 OK | Profil berhasil diambil |
| 11 | Update profil | PATCH | `/api/profile` | 200 OK | Profil berhasil diperbarui |
| 12 | Login gagal (password salah) | POST | `/api/auth/login` | 401 Unauthorized | Login ditolak dengan pesan `Invalid email or password` |
| 13 | Request tanpa token | GET | `/api/tasks` | 401 Unauthorized | Akses ditolak dengan pesan `Authentication required` |
| 14 | Request tanpa token | GET | `/api/profile` | 401 Unauthorized | Akses profil ditolak |
| 15 | Token tidak valid | GET | `/api/auth/me` | 401 Unauthorized | Token ditolak dengan pesan `Invalid authentication token` |
| 16 | Akses data akun lain (detail) | GET | `/api/tasks/:id` | 404 Not Found | Detail tugas akun lain ditolak |
| 17 | Akses data akun lain (ubah) | PATCH | `/api/tasks/:id` | 404 Not Found | Perubahan tugas akun lain ditolak |
| 18 | Akses data akun lain (hapus) | DELETE | `/api/tasks/:id` | 404 Not Found | Penghapusan tugas akun lain ditolak |
| 19 | Daftar tugas akun lain | GET | `/api/tasks` | 200 OK | Hanya memuat tugas milik akun sendiri (kosong) |
| 20 | Verifikasi data pemilik | GET | `/api/tasks/:id` | 200 OK | Data tugas pemilik tetap utuh setelah percobaan akses akun lain |
| 21 | Validasi email bukan Gmail | POST | `/api/auth/register` | 400 Bad Request | Email non-Gmail ditolak |
| 22 | Validasi tugas tanpa subject | POST | `/api/tasks` | 400 Bad Request | Tugas tanpa `subject` ditolak |

Seluruh pengujian di atas memberikan status code dan response yang sesuai dengan kebutuhan backend CampusFlow. Pengujian otomatis menggunakan Postman Collection Runner dan Newman menghasilkan **29 request** dengan **58 assertion** yang seluruhnya lulus (**58 passed, 0 failed, 0 error**).

Endpoint lampiran tugas juga diuji melalui automated test backend (`npm test`). Suite backend kini memiliki **25 test** yang seluruhnya lulus, termasuk upload dan penggantian lampiran JPEG/PNG/WebP, validasi file kosong/tipe palsu/ukuran berlebih, pembatasan akses ke pemilik tugas, penolakan upload pada tugas selesai, serta pembersihan file saat tugas dihapus.

---

## BAB V KESIMPULAN

Berdasarkan pengujian menggunakan Postman, backend CampusFlow berhasil berjalan dan terhubung dengan database MySQL. Seluruh endpoint utama telah diuji, meliputi:

1. Health check backend dan database.
2. Registrasi akun, login, dan verifikasi JWT.
3. Operasi CRUD tugas serta perubahan status tugas.
4. Pengambilan dan perubahan profil pengguna.
5. Upload dan akses lampiran gambar tugas dengan validasi tipe/ukuran file serta pembatasan hak akses pemilik.
6. Pengujian negatif berupa login gagal, request tanpa token, token tidak valid, validasi input, dan akses data milik akun lain.

Hasil pengujian menunjukkan bahwa setiap endpoint mengembalikan status code dan response yang sesuai, termasuk penolakan akses pada skenario negatif, sehingga backend siap digunakan oleh aplikasi mobile CampusFlow.
