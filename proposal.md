# TUGAS 1 — Proposal dan Usulan Desain

**Proyek:** CampusFlow — Aplikasi Pengelola Tugas Mahasiswa

**Pertemuan:** 11  
**Pengumpulan:** Sebelum pertemuan 12  
**Target penilaian:** 15%

> Dokumen ini merupakan proposal awal. Implementasi aplikasi dapat berkembang berdasarkan hasil pemeriksaan kebutuhan dan desain.

## Identitas Mahasiswa

| Data | Isi |
|---|---|
| Nama | Hildan Faris Kamaludin |
| NIM | ______________________________ |
| Kelas | ______________________________ |
| Mata kuliah | Mobile Multi Platform |
| Program studi | ______________________________ |
| Dosen | ______________________________ |

---

# BAB I. Pendahuluan

## 1.1 Latar Belakang

Mahasiswa menerima informasi tugas dari banyak sumber, seperti grup WhatsApp, LMS, penjelasan dosen, catatan pribadi, dan diskusi kelas. Informasi tersebut sering tidak tersimpan dalam satu tempat. Akibatnya, mahasiswa dapat lupa mencatat tugas, terlambat mengerjakan tugas, atau kesulitan menentukan tugas yang harus diprioritaskan.

Pengelolaan tugas secara manual juga menyulitkan mahasiswa ketika jumlah tugas meningkat. Catatan yang tersebar membuat informasi seperti judul tugas, catatan pengerjaan, tenggat waktu, dan status penyelesaian tidak mudah dipantau. Pengingat yang hanya bergantung pada ingatan pribadi juga berisiko menyebabkan tenggat terlewat.

CampusFlow diusulkan sebagai aplikasi mobile untuk membantu mahasiswa menyimpan dan mengelola tugas akademik dalam satu tempat. Pengguna dapat membuat tugas, menentukan tenggat, menambahkan catatan, mengatur pengingat lokal, melihat riwayat tugas yang selesai, serta mengelola profil. Aplikasi mobile dipilih karena smartphone mudah dibawa, dapat digunakan kapan saja, dan mendukung notifikasi lokal untuk membantu mengingat tenggat.

Pengembangan aplikasi dibatasi pada pengelolaan tugas pribadi. CampusFlow tidak mengambil data langsung dari sistem akademik kampus. Data tugas dimasukkan dan dikelola oleh pengguna sendiri.

## 1.2 Rumusan Masalah

1. Bagaimana merancang aplikasi mobile yang membantu mahasiswa mencatat dan mengelola tugas akademik secara terpusat?
2. Bagaimana membantu mahasiswa mengingat tenggat tugas melalui pengingat lokal yang dapat diatur?
3. Bagaimana menyediakan alur penggunaan yang sederhana untuk melihat, menambah, mengubah, menyelesaikan, dan mengelola riwayat tugas?

## 1.3 Tujuan

1. Merancang aplikasi mobile CampusFlow untuk mengelola daftar tugas mahasiswa.
2. Mengimplementasikan fitur autentikasi lokal, CRUD tugas, status penyelesaian, profil pengguna, dan riwayat tugas.
3. Mengimplementasikan pengingat lokal berdasarkan pilihan waktu sebelum tenggat.
4. Menguji kemudahan alur utama aplikasi pada perangkat Android dan Expo Go.

## 1.4 Manfaat

### Bagi mahasiswa

- Menyimpan informasi tugas dalam satu aplikasi.
- Memantau tugas aktif dan tugas yang telah selesai.
- Mengurangi risiko lupa terhadap tenggat tugas.
- Mengatur pengingat sesuai kebutuhan.
- Mengakses daftar tugas melalui perangkat mobile.

### Bagi proses pembelajaran

- Menjadi contoh penerapan aplikasi mobile dengan navigasi, penyimpanan lokal, notifikasi, dan pengelolaan data.
- Menunjukkan penerapan analisis kebutuhan, desain antarmuka, serta pengujian aplikasi.

## 1.5 Batasan Masalah

1. Aplikasi ditujukan untuk mahasiswa sebagai pengguna utama.
2. Data tugas dimasukkan secara manual oleh pengguna.
3. Aplikasi tidak terhubung dengan SIAKAD, LMS, kalender akademik, atau sistem kampus lain.
4. Fitur tugas berfokus pada judul, tenggat, catatan, status, dan pengingat.
5. Lampiran multimedia dibatasi pada foto/avatar profil; aplikasi tidak mengelola lampiran foto pada tugas.
6. Pengingat menggunakan local notification pada perangkat, bukan push notification dari server.
7. Pilihan pengingat tugas adalah tanpa pengingat, 3 hari sebelum, 2 hari sebelum, 1 hari sebelum, atau 1 jam sebelum tenggat. Pilihan default adalah 3 hari sebelum tenggat.
8. Pengujian utama dilakukan pada Android melalui Expo Go. Web preview digunakan untuk pemeriksaan tampilan dan alur dasar.
9. Backend dan REST API menjadi rancangan pengembangan lanjutan; versi prototipe menggunakan penyimpanan lokal untuk data tugas.
10. Sistem pembayaran, kolaborasi tugas, sinkronisasi lintas perangkat, dan integrasi kalender tidak dikerjakan.
11. Password pada prototipe tidak dikirim ke server. Untuk implementasi produksi, autentikasi harus menggunakan backend dan penyimpanan password berbentuk hash.

## 1.6 Teknologi yang Digunakan

- React Native dengan Expo.
- Expo Router untuk navigasi halaman.
- TypeScript untuk penulisan kode bertipe.
- Redux Toolkit untuk state management.
- AsyncStorage untuk penyimpanan data tugas lokal.
- `expo-notifications` untuk local notification.
- `expo-image-picker` dan kamera perangkat untuk avatar profil.
- Android sebagai platform pengujian utama.
- Git dan GitHub untuk version control.

---

# BAB II. Analisis Kebutuhan

## 2.1 Calon Pengguna

Calon pengguna adalah mahasiswa yang memiliki beberapa tugas dari mata kuliah berbeda dan membutuhkan cara sederhana untuk mencatat tenggat serta status tugas.

Karakteristik pengguna:

- Menggunakan smartphone Android.
- Menerima tugas dari berbagai media.
- Membutuhkan daftar tugas yang cepat dipahami.
- Tidak selalu memiliki waktu untuk memasukkan data yang kompleks.
- Membutuhkan pengingat sebelum tenggat.

## 2.2 Aktivitas yang Dibantu

CampusFlow membantu aktivitas berikut:

1. Membuat akun dan masuk ke aplikasi.
2. Melihat daftar tugas aktif.
3. Membuat tugas dengan judul, tanggal, waktu, catatan, dan pengingat.
4. Membuka detail tugas.
5. Mengubah data tugas dan pengaturan pengingat.
6. Menandai tugas sebagai selesai.
7. Melihat tugas selesai pada halaman History.
8. Menghapus tugas yang sudah berada di History.
9. Mengubah profil dan avatar.
10. Menerima notifikasi lokal sebelum tenggat.

## 2.3 Kebutuhan Fungsional

| Kode | Kebutuhan |
|---|---|
| F01 | Pengguna dapat melakukan registrasi dengan nama, email Gmail, dan password. |
| F02 | Pengguna dapat login dan logout. |
| F03 | Pengguna dapat melihat daftar tugas aktif pada halaman Home. |
| F04 | Pengguna dapat menambahkan tugas dengan subject, tanggal, waktu, catatan, dan reminder. |
| F05 | Pengguna dapat melihat detail tugas. |
| F06 | Pengguna dapat mengubah data tugas dan reminder. |
| F07 | Pengguna dapat menyelesaikan tugas melalui tombol Finish. |
| F08 | Sistem memindahkan tugas selesai ke halaman History. |
| F09 | Pengguna dapat menghapus tugas dari halaman History. |
| F10 | Pengguna dapat memilih No reminder, 3 days before, 2 days before, 1 day before, atau 1 hour before. |
| F11 | Sistem menjadwalkan local notification berdasarkan pilihan reminder dan waktu tenggat. |
| F12 | Sistem membatalkan atau menjadwalkan ulang reminder ketika tugas diedit, diselesaikan, atau dihapus. |
| F13 | Pengguna dapat membuka detail tugas dengan menekan notifikasi. |
| F14 | Pengguna dapat melihat dan mengubah profil. |
| F15 | Pengguna dapat memilih avatar dari galeri atau kamera pada perangkat yang mendukung. |
| F16 | Sistem menyimpan data tugas secara lokal agar tetap tersedia setelah aplikasi dibuka kembali. |

## 2.4 Kebutuhan Nonfungsional

| Kode | Kebutuhan |
|---|---|
| NF01 | Antarmuka mudah dipahami oleh pengguna baru. |
| NF02 | Navigasi utama menggunakan Home, Create, dan History. |
| NF03 | Aplikasi memberikan pesan validasi ketika field wajib belum diisi. |
| NF04 | Kesalahan izin notifikasi, kamera, atau galeri ditangani tanpa membuat aplikasi berhenti. |
| NF05 | Data lokal tersimpan menggunakan AsyncStorage. |
| NF06 | Struktur kode menggunakan TypeScript dan komponen yang dapat digunakan kembali. |
| NF07 | Aplikasi dapat digunakan pada ukuran layar mobile umum. |
| NF08 | Tombol aksi memiliki label dan ikon yang jelas. |
| NF09 | Reminder yang waktunya sudah lewat tidak dijadwalkan. |
| NF10 | Pada web preview, fitur local notification menampilkan perilaku degradasi yang aman karena web tidak menjadwalkan notifikasi native. |
| NF11 | Password dan data pengguna harus dilindungi pada pengembangan backend berikutnya. |
| NF12 | Aplikasi diuji menggunakan typecheck, web export, dan uji alur pada perangkat atau emulator. |

## 2.5 Aturan Bisnis

1. Subject, tanggal, dan waktu wajib diisi ketika membuat atau mengubah tugas.
2. Tugas baru memiliki status `active`.
3. Tombol Finish mengubah status tugas menjadi `finished` dan memindahkannya ke History.
4. Penghapusan hanya tersedia untuk tugas yang sudah berada di History.
5. Reminder default tugas baru adalah 3 hari sebelum tenggat.
6. Jika waktu reminder telah lewat, sistem tidak menjadwalkan notifikasi.
7. Ketika reminder diubah, jadwal notifikasi lama dibatalkan.
8. Ketika tugas selesai atau dihapus, jadwal notifikasi dibatalkan.

---

# BAB III. Usulan Desain

## 3.1 Nama Aplikasi dan Deskripsi Solusi

### Nama aplikasi

**CampusFlow**

### Deskripsi

CampusFlow adalah aplikasi mobile pengelola tugas mahasiswa. Aplikasi menyatukan pencatatan tugas, tenggat, catatan, status penyelesaian, riwayat tugas, profil, dan pengingat lokal dalam satu alur sederhana.

Alur utama aplikasi:

```text
Login/Register
      |
     Home --------> Create Task
      |                 |
      v                 v
 Task Detail <------ Save Task
      |
  Finish Task
      |
   History --------> Delete
      
Home ----> Profile ----> Edit Profile
```

## 3.2 Daftar Fitur dan Prioritas

### Fitur wajib

1. Registrasi dan login.
2. Home dengan daftar tugas aktif.
3. Tambah tugas.
4. Detail tugas.
5. Edit tugas.
6. Finish task dan pemindahan ke History.
7. Penghapusan tugas dari History.
8. Penyimpanan tugas lokal.
9. Reminder lokal dengan pilihan H-3, H-2, H-1, H-1 jam, dan tanpa reminder.
10. Navigasi bottom tab Home, Create, dan History.

### Fitur penting

1. Profil pengguna.
2. Edit nama dan avatar.
3. Pilihan avatar dari galeri atau kamera.
4. Navigasi dari notifikasi ke detail tugas.
5. Pembatalan dan penjadwalan ulang reminder.
6. Validasi input dan pesan error.

### Fitur tambahan

1. Sinkronisasi data dengan REST API.
2. Database server untuk akses lintas perangkat.
3. Lampiran file pada tugas.
4. Filter berdasarkan status atau tanggal.
5. Integrasi kalender perangkat.
6. Pengingat berulang.
7. Statistik penyelesaian tugas.

## 3.3 Use Case Diagram

```mermaid
flowchart LR
    User((Mahasiswa))

    UC1([Registrasi])
    UC2([Login])
    UC3([Melihat tugas aktif])
    UC4([Membuat tugas])
    UC5([Melihat detail tugas])
    UC6([Mengubah tugas])
    UC7([Menyelesaikan tugas])
    UC8([Melihat History])
    UC9([Menghapus tugas selesai])
    UC10([Mengatur reminder])
    UC11([Menerima notifikasi lokal])
    UC12([Mengelola profil/avatar])
    UC13([Logout])

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC12
    User --> UC13
    UC10 --> UC11
    UC4 --> UC10
    UC6 --> UC10
    UC7 --> UC11
    UC9 --> UC11
```

## 3.4 Wireframe dan Alur Navigasi

Wireframe berikut merupakan rancangan struktur halaman. Implementasi visual dapat menggunakan komponen React Native dengan gaya visual CampusFlow.

### Halaman 1 — Login

```text
+--------------------------------+
|          CampusFlow            |
|       Welcome back             |
|                                |
|  Email                         |
|  [________________________]    |
|  Password                      |
|  [________________________]    |
|                                |
|  [          Login          ]   |
|                                |
|  Create an account             |
+--------------------------------+
```

Fungsi: memasukkan email dan password, login, atau menuju Register.

### Halaman 2 — Register

```text
+--------------------------------+
|       Create your account      |
|                                |
|  Name                          |
|  [________________________]    |
|  Gmail                         |
|  [________________________]    |
|  Password                      |
|  [________________________]    |
|                                |
|  [       Create account    ]   |
|  Back to login                 |
+--------------------------------+
```

Fungsi: membuat akun baru dengan validasi Gmail.

### Halaman 3 — Home

```text
+--------------------------------+
|  [avatar]  TASK OVERVIEW       |
|  Active tasks                  |
|                                |
|  [Task card]                   |
|  Subject                       |
|  Deadline       Reminder       |
|                                |
|  [Task card]                   |
|                                |
| Home       Create      History |
+--------------------------------+
```

Fungsi: menampilkan tugas aktif dan membuka detail tugas.

### Halaman 4 — Create Task

```text
+--------------------------------+
|  Create Task                   |
|                                |
|  Subject                       |
|  [________________________]    |
|  Date              Time        |
|  [__________]      [_______]   |
|  Reminder                      |
|  [No reminder] [3 days before] |
|  [2 days] [1 day] [1 hour]     |
|  Notes                         |
|  [________________________]    |
|  [       Save Task         ]   |
+--------------------------------+
```

Fungsi: membuat tugas dan menentukan reminder.

### Halaman 5 — Task Detail

```text
+--------------------------------+
|  < Task Detail                 |
|                                |
|  Subject                       |
|  Mobile Multi Platform         |
|                                |
|  Deadline      12 Dec 09:30   |
|  Reminder      3 days before   |
|  Notes                         |
|  Detail catatan tugas          |
|                                |
|  [ Edit Task ] [ Finish Task ] |
+--------------------------------+
```

Fungsi: melihat detail, mengedit, atau menyelesaikan tugas.

### Halaman 6 — History

```text
+--------------------------------+
|  HISTORY                       |
|  Completed tasks               |
|                                |
|  [Finished task card]          |
|  Completed                     |
|                         [trash]|
|                                |
| Home       Create      History |
+--------------------------------+
```

Fungsi: melihat tugas selesai dan menghapus tugas dari riwayat.

### Halaman 7 — Profile

```text
+--------------------------------+
|  < My Profile                  |
|                                |
|             [avatar]           |
|          Student Name          |
|          email@gmail.com       |
|                                |
|  [ Edit Profile ]              |
|  [ Change Password ]           |
|  [ Logout ]                    |
+--------------------------------+
```

Fungsi: melihat profil dan menuju pengaturan profil.

### Alur Navigasi

```text
Login
  ├── Register ──> Login
  └── Home
        ├── Create ──> Save ──> Home
        ├── Task Detail ──> Edit ──> Save ──> Detail
        │                 └── Finish ──> History
        ├── History ──> Delete
        └── Profile ──> Edit Profile / Change Password / Logout
```

## 3.5 ERD Awal

### Entitas dan atribut

| Entitas | Atribut utama |
|---|---|
| `users` | `id` (PK), `name`, `email`, `password_hash`, `avatar_url`, `created_at` |
| `tasks` | `id` (PK), `user_id` (FK), `subject`, `notes`, `deadline_date`, `deadline_time`, `status`, `reminder`, `reminder_id`, `created_at`, `updated_at` |
| `notifications` | `id` (PK), `task_id` (FK), `user_id` (FK), `reminder_option`, `scheduled_at`, `status` |

### Relasi

- Satu `users` memiliki banyak `tasks`.
- Satu `users` memiliki banyak `notifications`.
- Satu `tasks` dapat memiliki satu atau beberapa catatan jadwal notifikasi dalam riwayat sistem.
- Satu `notifications` terkait dengan satu `tasks` dan satu `users`.
- `tasks.user_id` memastikan tugas hanya dimiliki oleh pengguna pembuatnya.

### Diagram ERD

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    USERS ||--o{ NOTIFICATIONS : receives
    TASKS ||--o{ NOTIFICATIONS : schedules

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        string avatar_url
        datetime created_at
    }

    TASKS {
        uuid id PK
        uuid user_id FK
        string subject
        text notes
        date deadline_date
        time deadline_time
        string status
        string reminder
        string reminder_id
        datetime created_at
        datetime updated_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid task_id FK
        uuid user_id FK
        string reminder_option
        datetime scheduled_at
        string status
    }
```

Pada prototipe lokal, entitas `users` dan `notifications` belum disimpan sebagai tabel database server. Struktur tersebut disiapkan sebagai rancangan ketika backend REST API dikembangkan.

## 3.6 Diagram Arsitektur

```mermaid
flowchart TB
    Mobile[Expo React Native Mobile App\nTypeScript + Expo Router]
    State[Redux Toolkit\nApplication State]
    Local[AsyncStorage\nLocal Task Persistence]
    Native[Device Native Services\nCamera, Gallery, Local Notifications]
    API[REST API\nPlanned Backend]
    Backend[Backend Service\nPlanned]
    DB[(Database\nPlanned)]
    Files[(File Storage\nPlanned for future uploads)]

    Mobile --> State
    State --> Local
    Mobile --> Native
    Mobile -. future sync .-> API
    API --> Backend
    Backend --> DB
    Backend -. avatar/file storage .-> Files
```

### Penjelasan arsitektur

1. **Mobile app** menangani antarmuka, navigasi, validasi input, dan interaksi pengguna.
2. **Redux Toolkit** menyimpan state tugas dan profil selama sesi aplikasi.
3. **AsyncStorage** menyimpan tugas secara lokal agar tugas dapat dipulihkan setelah aplikasi dibuka kembali.
4. **Native services** menangani kamera, galeri, dan local notification melalui modul Expo.
5. **REST API** dan **backend** merupakan rancangan pengembangan lanjutan untuk autentikasi, sinkronisasi, dan akses lintas perangkat.
6. **Database** akan menyimpan pengguna dan tugas pada versi produksi.
7. **File storage** dapat digunakan untuk avatar atau lampiran jika fitur upload dikembangkan.

---

# BAB IV. Rencana Pengerjaan

| Tahap | Kegiatan | Hasil |
|---|---|---|
| 1 | Analisis masalah dan kebutuhan | Rumusan masalah, kebutuhan fungsional dan nonfungsional |
| 2 | Desain awal | Wireframe, use case, ERD, arsitektur |
| 3 | Persiapan proyek | Expo, TypeScript, Expo Router, struktur folder |
| 4 | Implementasi autentikasi | Login, register, logout, validasi |
| 5 | Implementasi tugas | Home, Create, Detail, Edit, Finish, History |
| 6 | Implementasi multimedia | Avatar dari kamera dan galeri |
| 7 | Implementasi reminder | Local notification H-3, H-2, H-1, H-1 jam |
| 8 | Penyimpanan data | AsyncStorage dan pemulihan data setelah reload |
| 9 | Pengujian | Typecheck, export web, uji perangkat Android, uji alur |
| 10 | Dokumentasi | README, screenshot, laporan, dan proposal PDF |

# BAB V. Luaran dan Pemeriksaan

## 5.1 Luaran

1. Dokumen proposal dalam format Markdown dan PDF.
2. Aplikasi mobile CampusFlow.
3. Source code TypeScript berbasis Expo.
4. Wireframe dan diagram desain.
5. Dokumentasi penggunaan dan pengembangan.
6. Screenshot halaman aplikasi.
7. Hasil pengujian alur utama.

## 5.2 Rencana Pemeriksaan

- Memastikan seluruh kebutuhan wajib tercantum dalam desain.
- Memeriksa alur Login/Register sampai Home.
- Memeriksa pembuatan dan pengubahan tugas.
- Memeriksa perpindahan tugas ke History setelah Finish.
- Memeriksa penghapusan tugas hanya dari History.
- Memeriksa pilihan reminder: H-3, H-2, H-1, H-1 jam, dan No reminder.
- Memeriksa penyimpanan tugas setelah aplikasi dimuat ulang.
- Memeriksa tampilan pada perangkat Android.
- Memeriksa penanganan permission notifikasi, kamera, dan galeri.
- Memeriksa bahwa aplikasi tetap dapat digunakan ketika notifikasi tidak tersedia.

# Penutup

CampusFlow dirancang sebagai solusi sederhana dan realistis untuk masalah pencatatan serta pengingat tugas mahasiswa. Ruang lingkup dipusatkan pada fitur inti yang dapat diselesaikan dalam waktu tersedia, yaitu autentikasi, pengelolaan tugas, status tugas, history, profil, avatar, penyimpanan lokal, dan reminder. Pengembangan backend, sinkronisasi lintas perangkat, serta integrasi sistem kampus ditempatkan sebagai pengembangan lanjutan agar target utama tetap layak diselesaikan.
