# UAS Mobile Multi Platform - CampusFlow

CampusFlow adalah aplikasi pengelola tugas akademik mahasiswa berbasis mobile multi-platform. Frontend menggunakan Expo React Native, TypeScript, Expo Router, dan Redux Toolkit. Backend menggunakan Express dan MySQL untuk autentikasi, tugas, profil, dan lampiran tugas.

## Struktur Repository

| Path | Keterangan |
|---|---|
| `CampusFlow/` | Aplikasi mobile Expo React Native |
| `backend/` | REST API Node.js dan Express |
| `database/` | Migration, seed, dan schema MySQL |
| `documentation/` | Arsitektur, struktur folder, roadmap, dan panduan pengujian |

Ketiga bagian memiliki dependency, script, dan file environment masing-masing.

## Teknologi

### Frontend

- React Native dengan Expo SDK 58
- TypeScript strict mode
- Expo Go
- Expo Router
- Redux Toolkit dan React Redux
- AsyncStorage untuk session, avatar, dan ID reminder
- Expo FileSystem untuk menyimpan avatar lokal
- Expo ImagePicker untuk kamera dan galeri
- Expo Notifications untuk reminder tugas lokal
- Axios untuk komunikasi REST API dengan Bearer JWT

### Backend

- Node.js 18+
- Express.js 5 dengan ES modules
- MySQL 8 melalui `mysql2`
- `bcryptjs` untuk hash password
- `jsonwebtoken` untuk JWT
- `multer` untuk upload lampiran tugas
- `dotenv` dan `cors`

### Database

- MySQL 8
- InnoDB
- `utf8mb4`

## Persyaratan

- Node.js 18 atau lebih baru
- npm 9 atau lebih baru
- Expo Go atau emulator Android
- MySQL 8

## Menjalankan Frontend

```bash
cd CampusFlow
npm install
npm start
```

Scan QR code menggunakan Expo Go. Tekan `w` untuk web atau `a` untuk Android.

URL API dapat diatur melalui `CampusFlow/.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

Untuk perangkat fisik, ganti `localhost` dengan alamat IP komputer pada jaringan yang sama.

Pemeriksaan TypeScript:

```bash
npm run typecheck
```

## Menjalankan Backend

MySQL harus aktif. Jalankan migration dari root repository:

```bash
mysql -u root -p < database/migrations/001_create_users.sql
mysql -u root -p < database/migrations/002_create_tasks.sql
mysql -u root -p < database/migrations/003_create_notifications.sql
mysql -u root -p < database/migrations/004_add_task_attachment.sql
```

Atau jalankan schema gabungan:

```bash
mysql -u root -p < database/schema/schema.sql
```

Jalankan backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Linux atau macOS:

```bash
cp .env.example .env
```

Isi `.env` dengan konfigurasi MySQL dan JWT lokal. Jangan commit `.env` asli.

## Endpoint Utama

- `GET /api/health` - memeriksa API dan koneksi database
- `POST /api/auth/register` - membuat akun
- `POST /api/auth/login` - login dan menerima JWT
- `POST /api/auth/logout` - mencabut token aktif
- `GET /api/auth/me` - mengambil data akun aktif
- `GET /api/tasks` - mengambil daftar tugas milik pengguna
- `POST /api/tasks` - membuat tugas
- `GET/PATCH/DELETE /api/tasks/:id` - melihat, mengubah, dan menghapus tugas
- `PATCH /api/tasks/:id/finish` - menyelesaikan tugas
- `POST /api/tasks/:id/attachment` - upload lampiran tugas
- `GET /api/tasks/:id/attachment` - mengambil lampiran milik pengguna
- `GET/PATCH /api/profile` - mengambil dan mengubah profil
- `PATCH /api/profile/password` - mengubah password

Upload lampiran menerima JPEG, PNG, dan WebP dengan ukuran maksimal 2 MB secara default. Lampiran hanya dapat diakses pemilik tugas.

## Notifikasi Lokal

Tugas dapat memiliki reminder lokal tiga hari, dua hari, satu hari, atau satu jam sebelum tenggat. Reminder dibuat, dijadwalkan ulang, dan dibatalkan pada perangkat. Push notification server tidak digunakan.

## File Environment

- `.env.example` - contoh konfigurasi root
- `backend/.env.example` - contoh konfigurasi server, MySQL, JWT, dan upload
- `CampusFlow/.env.example` - contoh URL API frontend

File contoh hanya berisi placeholder. Jangan commit password, secret, token, atau data pribadi.

## Script

| Lokasi | Perintah | Fungsi |
|---|---|---|
| `CampusFlow` | `npm start` | Menjalankan Expo |
| `CampusFlow` | `npm run typecheck` | Memeriksa TypeScript |
| `backend` | `npm start` | Menjalankan API |
| `backend` | `npm run dev` | Menjalankan API dengan nodemon |
| `backend` | `npm test` | Menjalankan test backend |

## Hasil Pemeriksaan

- Frontend typecheck: lulus
- Backend test: 26/26 lulus
- Pengujian Postman: 29 request dan 58 assertion
- Database MySQL: migration dan schema tersedia
