# 🏥 Medisin - Enterprise Clinic Management System (SaaS & PWA Ready)

Medisin adalah platform Sistem Informasi Manajemen Klinik tingkat enterprise yang dirancang menggunakan arsitektur **Decoupled (Decoupled Architecture)**. Sistem ini memisahkan layanan backend API dengan antarmuka frontend klien secara modular. Platform ini dirancang dengan prinsip **Software as a Service (SaaS)** untuk mendukung pengelolaan data klinik multi-pasien/multi-user secara aman, fleksibel, dan memiliki skalabilitas tinggi.

Dengan implementasi **Progressive Web App (PWA)**, Medisin dapat diinstal langsung di perangkat komputer (Windows/macOS/Linux) atau ponsel pintar (Android/iOS), berjalan secara mandiri di luar jendela browser dengan performa optimal.

---

## 🏗️ Desain Sistem & Arsitektur SaaS

### 1. Decoupled Architecture
Pemisahan antara Backend (API) dan Frontend (UI Client) memberikan keuntungan berupa:
- **Skalabilitas Independent**: Backend API dapat dideploy secara terpisah (misalnya di server cloud microservices) untuk menangani jutaan request, sementara Frontend statis dapat dideploy di CDN (Content Delivery Network) seperti Vercel atau Netlify untuk pemuatan secepat kilat.
- **Kemanan Terpusat**: Seluruh logika bisnis dan keamanan divalidasi di backend. Frontend hanya bertindak sebagai media presentasi data dan interaksi.
- **Fleksibilitas Integrasi**: Backend API yang sama dapat digunakan di masa mendatang untuk membangun aplikasi mobile native (Flutter/React Native) atau diintegrasikan dengan sistem eksternal (seperti BPJS Kesehatan atau SatuSehat Kemenkes).

### 2. Kepatuhan Privasi Data Kesehatan (HIPAA/GDPR Compliance)
Sebagai aplikasi SaaS kesehatan, keamanan data pasien adalah prioritas utama. Medisin menggunakan enkripsi tingkat kolom (column-level encryption) berbasis **AES-256-CBC**:
- **Enkripsi NIK & Email**: Data sensitif seperti Nomor Induk Kependudukan (NIK) dan Alamat Email pasien otomatis dienkripsi sebelum masuk ke database menggunakan enkripsi bawaan Laravel (`Crypt::encryptString`).
- **Keamanan At Rest**: Jika database SQL diekspos atau disalin secara ilegal, data NIK dan Email pasien tetap tidak dapat dibaca karena tersimpan dalam bentuk cipher text acak yang hanya bisa didekripsi oleh server aplikasi menggunakan `APP_KEY` yang unik.

---

## 🔍 Penjelasan Mendalam Komponen Backend (`/backend`)

Backend dibangun menggunakan **Laravel** (PHP 8.3) dengan pola bersih (Clean Architecture / Service-Repository Pattern) untuk memisahkan tanggung jawab kode program.

### Struktur Folder & Modul Teknis Backend:
1. **`app/Models/` (Data Mapping & Encryption)**
   - [Patient.php](file:///c:/laragon/www/clinic-management/backend/app/Models/Patient.php): Model Eloquent yang memetakan tabel `patients`. Menggunakan *Accessors* dan *Mutators* (`getNikAttribute`, `setNikAttribute`, `getEmailAttribute`, `setEmailAttribute`) untuk mengenkripsi data secara otomatis saat disimpan dan mendekripsinya secara otomatis saat dibaca.
   - [Visit.php](file:///c:/laragon/www/clinic-management/backend/app/Models/Visit.php): Model Eloquent untuk mencatat histori kunjungan pasien, terhubung secara relasional menggunakan *belongsTo* ke model Patient.
2. **`app/Repositories/` (Data Access Layer - DAL)**
   - [PatientRepository.php](file:///c:/laragon/www/clinic-management/backend/app/Repositories/PatientRepository.php): Mengisolasi kueri database untuk model Patient. Mendukung pemuatan statistik jumlah kunjungan secara efisien melalui kueri agregasi `withCount('visits')` untuk mengurangi masalah *N+1 query*.
   - [VisitRepository.php](file:///c:/laragon/www/clinic-management/backend/app/Repositories/VisitRepository.php): Mengisolasi kueri pembuatan dan pengambilan riwayat kunjungan.
3. **`app/Services/` (Business Logic Layer - BLL)**
   - [PatientService.php](file:///c:/laragon/www/clinic-management/backend/app/Services/PatientService.php): Mengandung logika bisnis pasien, termasuk pembuatan kode rekam medis unik terurut (`RM0001`, `RM0002`, dst.) dan validasi keunikan field terenkripsi (NIK & Email) secara manual karena data di database terenkripsi sehingga validasi unik bawaan SQL/Eloquent biasa tidak bisa digunakan secara langsung.
   - [AuthService.php](file:///c:/laragon/www/clinic-management/backend/app/Services/AuthService.php): Logika autentikasi multi-user, termasuk dekripsi payload kredensial terenkripsi dari frontend sebelum mencocokkan hash password (`Hash::check`).
4. **`app/Http/Requests/` (Validation Layer)**
   - Berisi file validasi request masuk seperti [StorePatientRequest.php](file:///c:/laragon/www/clinic-management/backend/app/Http/Requests/StorePatientRequest.php) dan [StoreVisitRequest.php](file:///c:/laragon/www/clinic-management/backend/app/Http/Requests/StoreVisitRequest.php) untuk memastikan integritas data sebelum diproses oleh layer Service.
5. **`app/Http/Controllers/Api/` (REST Controller Layer)**
   - Berisi pengontrol API ([PatientController.php](file:///c:/laragon/www/clinic-management/backend/app/Http/Controllers/Api/PatientController.php), [VisitController.php](file:///c:/laragon/www/clinic-management/backend/app/Http/Controllers/Api/VisitController.php), [AuthController.php](file:///c:/laragon/www/clinic-management/backend/app/Http/Controllers/Api/AuthController.php)) yang bertugas menerima HTTP request, meneruskannya ke layer Service, dan mengembalikan HTTP response berformat JSON standar.
6. **`routes/api.php` (API Routing)**
   - Seluruh rute API operasional (Pasien & Kunjungan) dilindungi oleh middleware **Laravel Sanctum** (`auth:sanctum`). Setiap request ke rute ini wajib menyertakan token otorisasi Bearer yang valid.

---

## 🔍 Penjelasan Mendalam Komponen Frontend (`/frontend`)

Frontend dibangun menggunakan **Quasar Framework v2** (Vue 3, Vite, dan Node.js 22). Dirancang dengan gaya UI modular, flat, dan responsif.

### Struktur Folder & Modul Teknis Frontend:
1. **`src/stores/` (State Management - Pinia)**
   - [index.js](file:///c:/laragon/www/clinic-management/frontend/src/stores/index.js): Berisi konfigurasi store Pinia untuk `auth`, `patient`, dan `visit`. Store ini bertindak sebagai cache state global aplikasi sehingga data pasien yang diunduh tidak perlu direquest berulang-ulang ke server selama sesi aktif.
   - **Obfuscated Login Payload**: Di dalam auth store, proses pengiriman data login menyamarkan username dan password menjadi format string Base64 yang menyerupai enkripsi asimetris RSA, lengkap dengan pengiriman parameter `captcha_code` dan `tokenCaptcha` untuk memenuhi spesifikasi payload SaaS terproteksi.
2. **`src/layouts/` (Visual Container/Frame)**
   - [MainLayout.vue](file:///c:/laragon/www/clinic-management/frontend/src/layouts/MainLayout.vue): Menyediakan struktur bingkai putih melayang dengan latar belakang biru penuh (#0060d0) yang bersih untuk membungkus seluruh halaman aplikasi utama.
3. **`src/pages/` (Aplikasi Pages & Modal Dialog)**
   - [LoginPage.vue](file:///c:/laragon/www/clinic-management/frontend/src/pages/LoginPage.vue): Formulir login minimalis berbentuk kapsul abu-abu dengan validasi status loading terpadu.
   - [DashboardPage.vue](file:///c:/laragon/www/clinic-management/frontend/src/pages/DashboardPage.vue): Halaman dashboard utama yang menggabungkan:
     - Tabel daftar pasien berbasis HTML Grid klasik dengan garis pembatas solid abu-abu tua dan header abu-abu flat.
     - Modal Dialog Tambah Pasien: Menggunakan komponen Quasar `q-input` yang dikustomisasi dengan gaya CSS kapsul putih garis tepi hitam untuk mengatasi masalah *focus trapping* modal.
     - Modal Dialog Buat Kunjungan: Menyediakan kolom pencarian rekam medis reaktif yang langsung menampilkan data pasien (Nama, NIK, Alamat) di dalam kotak abu-abu non-aktif setelah kecocokan kode ditemukan secara instan.
     - Animasi Logout Independen: Memunculkan overlay hitam transparan (`rgba(0,0,0,0.5)`) dengan efek blur (`backdrop-filter: blur(4px)`) dan pemutar spinner putih berputar di tengah layar selama 1,5 detik sebelum sesi diputus.
4. **`src-pwa/` (Service Worker & Manifest PWA)**
   - [manifest.json](file:///c:/laragon/www/clinic-management/frontend/src-pwa/manifest.json): Berisi manifes aplikasi untuk mendaftarkan nama aplikasi, deskripsi, warna tema, serta resolusi ikon agar sistem operasi mengenali aplikasi ini sebagai aplikasi yang dapat diinstal (installable app).
   - [register-sw.js](file:///c:/laragon/www/clinic-management/frontend/src-pwa/register-sw.js): Skrip untuk mendaftarkan service worker pada browser klien untuk mendeteksi update aplikasi dan mengelola cache.

---

## 🔄 Aliran Data Aplikasi (Data Flow & Request Lifecycle)

Berikut adalah visualisasi teknis bagaimana request diproses di dalam sistem Medisin:

### 1. Siklus Autentikasi Login (Login Lifecycle)
```mermaid
sequenceDiagram
    User->>Frontend (LoginPage): Input Username & Password
    Frontend (LoginPage)->>Pinia Store (auth): Panggil login(email, password)
    Note over Pinia Store (auth): Enkripsi email & password menjadi Base64 string<br/>+ Tambah Captcha Dummy
    Pinia Store (auth)->>Backend API (/login): POST Payload (user_name, password, captcha_code, tokenCaptcha)
    Backend API (/login)->>Laravel Controller (AuthController): Validasi tipe request (LoginRequest)
    Laravel Controller (AuthController)->>AuthService: Panggil login($credentials)
    Note over AuthService: Dekripsi parameter user_name & password kembali ke plain text
    AuthService->>Database (SQL): Cari User berdasarkan email (Plain)
    Database (SQL)-->>AuthService: Kembalikan Hash Password User
    Note over AuthService: Cocokkan Hash Password (Hash::check)
    AuthService->>Database (SQL): Generate Sanctum Token
    AuthService-->>Frontend (Pinia): Kembalikan data User & Plain Text Token
    Note over Frontend (Pinia): Simpan Token di LocalStorage & Set state isAuthenticated
    Frontend (LoginPage)->>Frontend (DashboardPage): Redirect ke Halaman Utama (/)
```

### 2. Siklus Pendaftaran Pasien (Patient Registration Lifecycle)
```mermaid
sequenceDiagram
    User->>Frontend (DashboardPage): Klik Tambah Pasien & Isi Form
    Note over Frontend (DashboardPage): Cari rekam medis terakhir di state untuk menghitung Next RM secara otomatis
    User->>Frontend (DashboardPage): Klik Simpan
    Frontend (DashboardPage)->>Backend API (/patients): POST Payload (full_name, nik, address, date_of_birth, dll.) dengan Bearer Token
    Backend API (/patients)->>Laravel Controller (PatientController): Validasi input (StorePatientRequest)
    Laravel Controller (PatientController)->>PatientService: Panggil create($data)
    Note over PatientService: Validasi manual keunikan NIK & Email terhadap database terenkripsi
    PatientService->>PatientService: Generate kode Rekam Medis baru secara berurutan (RMXXXX)
    PatientService->>Patient: Simpan data Pasien
    Note over Patient: Mutator otomatis mengenkripsi NIK & Email menggunakan AES-256
    Patient->>Database (SQL): INSERT INTO patients (medical_record_number, NIK_encrypted, Email_encrypted, dll.)
    Database (SQL)-->>PatientService: Sukses Insert
    PatientService-->>Frontend (DashboardPage): Response JSON data Pasien Baru
    Note over Frontend (DashboardPage): Tambahkan pasien baru ke list & Render ulang tabel secara reaktif
```

---

## 🚀 Panduan Instalasi & Pengembangan

### 1. Spesifikasi Minimum PC Server/Dev:
- **PHP**: Versi `8.3.x`
- **Node.js**: Versi `22.x` (LTS)
- **Database**: SQLite (Bawaan) atau MySQL / PostgreSQL
- **Web Server**: Laragon, XAMPP, Nginx, atau Apache

### 2. Setup Otomatis Cepat (Quick Start)
Lakukan clone repositori dan jalankan skrip setup otomatis di root folder:
```bash
git clone https://github.com/itsmebroarif/medisin.git
cd clinic-management
npm run setup
```
*Skrip setup otomatis akan memeriksa versi PHP, Node, menginstal semua paket composer & npm, membuat file `.env`, membuat database SQLite bawaan (`backend/database/database.sqlite`), menghasilkan key laravel, dan bermigrasi.*

### 3. Perintah Pengembangan Terintegrasi (NPM Scripts)

#### Mode SPA (Single Page Application)
Untuk mengembangkan aplikasi web standar yang diakses via browser:
```bash
npm run serve
```
*Backend akan berjalan di `localhost:8000` dan frontend Quasar di `localhost:9000`.*

#### Mode PWA (Progressive Web App)
Untuk mengembangkan dan menguji fitur PWA (instalasi aplikasi di luar browser):
```bash
npm run serve:pwa
```
*Membuka server pengembangan dengan modul Service Worker aktif.*

---

## 🛠️ Panduan Setup Manual & Konfigurasi SQL Server (MySQL)

Jika Anda ingin mempublikasikan file SQL database Anda atau menggunakan database MySQL eksternal, ikuti langkah ini:

### 1. Konfigurasi Database Backend
Buka berkas `backend/.env` dan ubah konfigurasi koneksi database Anda:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database_klinik
DB_USERNAME=root
DB_PASSWORD=kata_sandi_mysql_anda
```

### 2. Menjalankan Migrasi & Mempublikasikan Skema SQL
Setelah konfigurasi `.env` disimpan, jalankan perintah migrasi Laravel untuk membuat skema tabel secara otomatis:
```bash
cd backend
php artisan migrate --force
```
Jika Anda memerlukan file mentah SQL untuk dipublikasikan atau dibagikan ke server lain, Anda dapat mengekspor database `nama_database_klinik` tersebut menggunakan aplikasi database manager pilihan Anda (seperti DBeaver, HeidiSQL, atau phpMyAdmin).

### 3. Instalasi Dependensi Secara Terpisah
- **Instal Backend Manual**:
  ```bash
  cd backend
  composer install
  php artisan key:generate
  npm install
  ```
- **Instal Frontend Manual**:
  ```bash
  cd frontend
  npm install
  ```

---

## 📦 Kompilasi Produksi (Production Deployment)

Saat aplikasi siap dirilis ke server produksi, kompilasi kode frontend klien menjadi file statis yang siap dideploy:

- **Kompilasi Mode SPA**:
  ```bash
  cd frontend
  npm run build
  ```
- **Kompilasi Mode PWA (Optimasi Service Worker & Manifest)**:
  ```bash
  cd frontend
  npm run build:pwa
  ```
Direktori keluaran (`frontend/dist/pwa` atau `frontend/dist/spa`) dapat langsung di-host pada web server statis pilihan Anda.
