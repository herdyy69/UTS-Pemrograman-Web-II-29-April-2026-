# UTS Task Manager API

Sistem manajemen tugas sederhana yang dibangun dengan Node.js, Express, dan PostgreSQL untuk memenuhi tugas UTS Pemrograman Web.

## Fitur
- **CRUD Tasks**: Tambah, Lihat, Update, dan Hapus tugas.
- **Swagger Documentation**: Dokumentasi API interaktif.
- **Database Setup Script**: Script otomatis untuk membuat database dan tabel.

## Cara Instalasi & Menjalankan

### 1. Clone atau Buka Folder Proyek
Pastikan Anda berada di direktori utama proyek:
```bash
cd UTS-WEB-29-04-2026
```

### 2. Instal Dependensi
Jalankan perintah berikut untuk menginstal semua package yang dibutuhkan:
```bash
npm install
```

### 3. Konfigurasi Environment Variables
- Salin file `.env.example` menjadi `.env`:
  ```bash
  cp .env.example .env
  ```
- Buka file `.env` dan sesuaikan dengan konfigurasi PostgreSQL Anda (user, password, host, port).

Contoh isi `.env`:
```env
DB_USER=postgres
DB_PASSWORD=password_anda
DB_HOST=localhost
DB_PORT=5432
DB_NAME=uts_task_manager
PORT=3000
```

### 4. Setup Database
Jalankan script setup untuk membuat database dan tabel `tasks` secara otomatis:
```bash
node setup_db.js
```

### 5. Jalankan Aplikasi
Untuk mode pengembangan (dengan auto-reload):
```bash
npm run dev
```

Atau untuk mode produksi:
```bash
npm start
```

## Dokumentasi API
Setelah server berjalan, Anda dapat mengakses dokumentasi API (Swagger) di:
[http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## Endpoint API
- `GET /tasks` - Mengambil semua tugas.
- `GET /tasks/:id` - Mengambil detail satu tugas.
- `POST /tasks` - Membuat tugas baru.
- `PUT /tasks/:id` - Memperbarui tugas.
- `DELETE /tasks/:id` - Menghapus tugas.
