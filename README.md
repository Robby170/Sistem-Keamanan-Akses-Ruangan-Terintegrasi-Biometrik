<p align="center">
  <img src="https://img.shields.io/badge/ESP32-IoT-00979D?style=for-the-badge&logo=espressif&logoColor=white" />
  <img src="https://img.shields.io/badge/NestJS-Backend-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js-Frontend-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-AI%20Service-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
</p>

<h1 align="center">🔐 BioAccess — Sistem Keamanan Akses Ruangan Biometrik</h1>

<p align="center">
  <strong>Sistem kontrol akses pintu terintegrasi berbasis pengenalan wajah (Face Recognition), mikrokontroler ESP32, dan dashboard monitoring real-time.</strong>
</p>

<p align="center">
  <em>Proyek Kelompok • Internet of Things (IoT) • 2024</em>
</p>

---

## 📖 Deskripsi Singkat

**BioAccess** adalah sistem keamanan ruangan pintar yang menggabungkan teknologi **IoT (Internet of Things)** dan **Biometrik (Face Recognition)** untuk mengontrol akses masuk ke ruangan secara otomatis. Sistem ini dirancang sebagai pengganti kartu akses konvensional, dimana identifikasi pengguna dilakukan melalui kamera yang menangkap wajah dan mencocokkannya dengan database.

Seluruh aktivitas akses tercatat secara otomatis dan dapat dipantau melalui **dashboard web real-time** yang menampilkan statistik, riwayat akses, serta status perangkat.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| 🎯 **Verifikasi Wajah** | Pengenalan wajah via ESP32-CAM yang diteruskan ke model AI (FastAPI) |
| 🚪 **Kontrol Pintu Otomatis** | Relay terintegrasi membuka kunci pintu selama 4 detik saat akses diizinkan |
| 📊 **Dashboard Real-time** | Antarmuka web modern menampilkan statistik harian dan feed akses terbaru |
| 📜 **Riwayat Akses** | Pencatatan lengkap setiap percobaan akses (waktu, status, confidence, perangkat) |
| 🔴🟢 **Indikator Visual** | LED Hijau (akses diterima) dan LED Merah (standby/ditolak) pada perangkat |
| 🌐 **Tunneling Support** | Mendukung ngrok / localtunnel untuk koneksi Wokwi cloud ke server lokal |
| 🔧 **Manual Trigger** | Endpoint API untuk membuka pintu secara manual (untuk testing dan dashboard) |

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────────┐
│                        ARSITEKTUR BioAccess                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────────┐        ┌──────────────────┐                     │
│   │  ESP32-CAM   │──────▶ │   NestJS Backend │                     │
│   │  (Capture)   │  POST  │   (Port 3001)    │                     │
│   └──────────────┘ /verify└────────┬─────────┘                     │
│                                    │                                │
│   ┌──────────────┐                 │  Forward image                 │
│   │  ESP32 +     │◀── GET ────────┐│                                │
│   │  Relay +     │  /status       ││                                │
│   │  LED (Wokwi) │               ▼▼                                │
│   └──────────────┘        ┌──────────────────┐                     │
│         ▲                 │  FastAPI (AI)    │                     │
│         │                 │  Face Recognition│                     │
│         │                 │  (Port 8000)     │                     │
│     Polling               └──────────────────┘                     │
│     setiap 3 detik                                                  │
│                           ┌──────────────────┐                     │
│                           │  Next.js Frontend│                     │
│                           │  Dashboard       │                     │
│                           │  (Port 3000)     │                     │
│                           └────────┬─────────┘                     │
│                                    │                                │
│                           ┌────────▼─────────┐                     │
│                           │  MySQL Database  │                     │
│                           │  (Prisma ORM)    │                     │
│                           └──────────────────┘                     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Alur Kerja Utama

1. **ESP32-CAM** menangkap gambar wajah pengguna di depan pintu
2. Gambar dikirim via `POST /api/access/verify` ke **NestJS Backend**
3. Backend meneruskan gambar ke **FastAPI** (microservice AI) untuk pengenalan wajah
4. Hasil verifikasi dikembalikan ke ESP32 dan dicatat ke **MySQL** via Prisma ORM
5. Jika akses **GRANTED**, status pintu diperbarui dan **ESP32 poller** membaca sinyal tersebut
6. **Relay** aktif → **LED Hijau** menyala → Pintu terbuka selama 4 detik
7. Seluruh aktivitas dapat dipantau melalui **Dashboard Next.js** secara real-time

---

## 📁 Struktur Proyek

```
IOT/
├── backend/                          # 🛡️ NestJS — REST API & Business Logic
│   ├── prisma/
│   │   └── schema.prisma             # Skema database (User, AccessLog)
│   ├── src/
│   │   ├── access/
│   │   │   ├── access.controller.ts  # Endpoint REST API
│   │   │   ├── access.service.ts     # Logic verifikasi & status pintu
│   │   │   ├── access.module.ts      # Module registration
│   │   │   └── dto/
│   │   │       └── verify-response.dto.ts  # Data Transfer Objects
│   │   ├── prisma/
│   │   │   ├── prisma.service.ts     # Prisma client wrapper
│   │   │   └── prisma.module.ts      # Prisma module (Global)
│   │   ├── app.module.ts             # Root module
│   │   └── main.ts                   # Bootstrap & CORS config
│   ├── .env                          # Environment variables
│   └── package.json
│
├── frontend/                         # 🎨 Next.js — Dashboard Monitoring
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx            # Root layout (dark theme)
│   │   │   ├── page.tsx              # Halaman dashboard utama
│   │   │   └── globals.css           # Glassmorphism design system
│   │   ├── components/
│   │   │   ├── TopNav.tsx            # Navigation bar + live indicator
│   │   │   ├── MetricCard.tsx        # Kartu statistik animasi
│   │   │   ├── GlassCard.tsx         # Glass-effect container
│   │   │   ├── StatusBadge.tsx       # Badge GRANTED/DENIED
│   │   │   └── TimelineFeed.tsx      # Feed riwayat akses real-time
│   │   ├── hooks/
│   │   │   └── useAccessLogs.ts      # SWR hooks (auto-refresh)
│   │   └── lib/
│   │       └── api.ts                # API client & type definitions
│   ├── next.config.js                # API proxy rewrites
│   ├── tailwind.config.ts            # Design tokens & theme
│   └── package.json
│
└── package.json                      # Monorepo workspace root
```

---

## 🔌 API Endpoints

Semua endpoint berada di bawah prefix `/api`.

### Kontrol Akses Pintu (IoT)

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/access/status` | Mengambil status pintu saat ini *(polling oleh ESP32)* |
| `POST` | `/api/access/trigger` | Membuka/mengunci pintu secara manual |
| `POST` | `/api/access/verify` | Verifikasi wajah dari ESP32-CAM *(multipart/form-data)* |

### Dashboard & Monitoring

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/access/logs` | Riwayat akses *(pagination, filter status & tanggal)* |
| `GET` | `/api/access/stats` | Statistik ringkasan hari ini |

### Contoh Response

**`GET /api/access/status`** — Status pintu saat idle:
```json
{
  "status": "idle",
  "action": "lock",
  "access_granted": false,
  "message": "Pintu terkunci",
  "timestamp": "2024-10-30T16:07:35.546Z"
}
```

**`GET /api/access/status`** — Setelah ada verifikasi wajah yang berhasil:
```json
{
  "status": "success",
  "action": "open_door",
  "access_granted": true,
  "message": "Akses Diterima! (Verifikasi wajah: user-001)",
  "timestamp": "2024-10-30T16:08:12.123Z"
}
```

**`POST /api/access/trigger`** — Body request:
```json
{
  "action": "open_door",
  "reason": "Testing manual"
}
```

**`GET /api/access/stats`** — Statistik harian:
```json
{
  "totalToday": 147,
  "grantedToday": 132,
  "deniedToday": 15,
  "successRate": 89.8,
  "recentLogs": []
}
```

---

## 🔧 Konfigurasi

### Environment Variables (backend/.env)

```env
# ── Database ─────────────────────────────────────────────
DATABASE_URL="mysql://root:@localhost:3306/iot_biometric_access"

# ── Face Recognition Microservice ────────────────────────
FACE_RECOGNITION_URL="http://localhost:8000"

# ── Server ───────────────────────────────────────────────
PORT=3001

# ── File Upload ──────────────────────────────────────────
UPLOAD_DIR="./uploads/snapshots"
```

### Database Schema (Prisma)

Sistem menggunakan **MySQL** dengan dua tabel utama:

```prisma
enum AccessStatus {
  GRANTED
  DENIED
}

enum UserRole {
  MAHASISWA
  KARYAWAN
  ADMIN
}

model User {
  id          String      @id @default(uuid())
  nip         String      @unique              // NIP/NIM
  name        String
  email       String      @unique
  role        UserRole    @default(MAHASISWA)
  department  String?
  faceData    String?     @db.LongText
  isActive    Boolean     @default(true)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  accessLogs  AccessLog[]

  @@map("users")
}

model AccessLog {
  id          String       @id @default(uuid())
  userId      String?
  status      AccessStatus
  confidence  Float?
  snapshotUrl String?      @db.Text
  deviceId    String?
  roomName    String?
  ipAddress   String?
  timestamp   DateTime     @default(now())
  user        User?        @relation(fields: [userId], references: [id])

  @@map("access_logs")
}
```

---

## 🤖 Simulasi IoT — ESP32 di Wokwi

Untuk simulasi, kami menggunakan [**Wokwi**](https://wokwi.com) sebagai simulator ESP32 online. Karena Wokwi berjalan di cloud, ESP32 tidak bisa mengakses `localhost` secara langsung, sehingga diperlukan **tunneling service** (ngrok atau localtunnel) untuk mengekspos backend ke URL publik.

### Diagram Rangkaian (diagram.json)

```json
{
  "version": 1,
  "author": "BioAccess Team",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp" },
    { "type": "wokwi-relay-module", "id": "relay1" },
    { "type": "wokwi-led", "id": "led1", "attrs": { "color": "green" } },
    { "type": "wokwi-led", "id": "led2", "attrs": { "color": "red" } }
  ],
  "connections": [
    [ "relay1:VCC", "esp:5V", "red" ],
    [ "relay1:GND", "esp:GND.1", "black" ],
    [ "relay1:IN", "esp:4", "orange" ],
    [ "led1:A", "relay1:NO", "green" ],
    [ "led1:C", "esp:GND.2", "blue" ],
    [ "led2:A", "relay1:NC", "blue" ],
    [ "led2:C", "led1:C", "gold" ],
    [ "relay1:COM", "relay1:VCC", "white" ]
  ]
}
```

### Cara Kerja Rangkaian

| Komponen | Pin | Fungsi |
| :--- | :--- | :--- |
| **Relay Module** | `IN → GPIO 4` | Mengontrol kunci pintu (ON/OFF) |
| **LED Hijau** | `relay1:NO` | Menyala saat pintu **TERBUKA** (akses diterima) |
| **LED Merah** | `relay1:NC` | Menyala saat pintu **TERKUNCI** (standby) |
| **COM** | `→ VCC (5V)` | Sumber daya untuk switching LED melalui relay |

> **Logika:** Relay dalam keadaan default (LOW) menyambungkan COM ke NC → **LED Merah menyala**. Ketika sinyal `open_door` diterima, relay aktif (HIGH) → COM berpindah ke NO → **LED Hijau menyala** dan LED Merah padam.

### Kode ESP32 (sketch.ino)

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";

const char* serverUrl = "http://pintu-iot-kampus.loca.lt/api/access/status";

const int relayPin = 4;

void setup() {
  Serial.begin(115200);
  
  pinMode(relayPin, OUTPUT);
  digitalWrite(relayPin, LOW);

  Serial.println("\n==================================");
  Serial.println("  Sistem Akses IoT ESP32 Dimulai  ");
  Serial.println("==================================");

  WiFi.begin(ssid, password);
  Serial.print("Menghubungkan ke WiFi Wokwi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n[WiFi] Berhasil Terhubung!");
}

void loop() {
  cekAksesKeServer();
  delay(3000);
}

void cekAksesKeServer() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    
    http.addHeader("Bypass-Tunnel-Reminder", "true");
    http.addHeader("ngrok-skip-browser-warning", "true");
    http.addHeader("Content-Type", "application/json");

    int httpResponseCode = http.GET();

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.print("[HTTP ");
      Serial.print(httpResponseCode);
      Serial.print("] Respons: ");
      Serial.println(response);

      if (response.indexOf("\"action\":\"open_door\"") >= 0 ||
          response.indexOf("\"access_granted\":true") >= 0) {
        bukaPintu();
      }
    } else {
      Serial.print("[HTTP Error] Kode: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  }
}

void bukaPintu() {
  Serial.println("\n-------------------------------------------");
  Serial.println(">>> SINYAL BUKA DITERIMA! LED HIJAU AKTIF <<<");
  Serial.println("-------------------------------------------");
  
  digitalWrite(relayPin, HIGH);
  delay(4000);
  
  digitalWrite(relayPin, LOW);
  
  Serial.println(">>> Waktu Habis: Pintu Terkunci (LED Merah) <<<\n");
}
```

> ⚠️ **Catatan Penting:**
> - Gunakan protokol `http://` (bukan `https://`) pada `serverUrl` untuk menghindari error SSL handshake (`-1`) di ESP32 Wokwi.
> - Header `Bypass-Tunnel-Reminder` dan `ngrok-skip-browser-warning` **wajib disertakan** agar tunneling service tidak mengembalikan halaman HTML interaktif yang tidak bisa dibaca oleh ESP32.
> - Setelah ESP32 membaca status `open_door`, server secara otomatis me-reset status kembali ke `lock` agar relay tidak terpicu terus-menerus pada polling berikutnya.

---

### 📸 Dokumentasi Hasil Pengujian Simulasi

Berikut adalah bukti tangkapan layar pengujian simulasi ESP32 pada Wokwi yang telah terhubung ke backend melalui tunneling:

<p align="center">
  <img src="Hasil_Testing/Testing1.png" alt="Hasil Testing Simulasi ESP32 Wokwi" width="850" />
</p>

> **Analisis Hasil Pengujian:**
> - ✅ **Koneksi Wi-Fi Berhasil:** ESP32 sukses tersambung ke jaringan virtual Wokwi (`[WiFi] Berhasil Terhubung!`).
> - ✅ **Komunikasi HTTP Normal:** ESP32 berhasil melakukan polling ke endpoint backend dengan status `[HTTP 200]`.
> - ✅ **Status Default Terkunci:** Respons server `{"status":"idle","action":"lock","access_granted":false}` diterjemahkan oleh hardware dengan menyalakan **LED Merah** (kondisi standby / terkunci).

---

## 🎨 Desain Dashboard

Dashboard frontend dibangun menggunakan **Next.js** dengan design system **Glassmorphism** yang premium dan modern:

| Elemen | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router) |
| **Styling** | Tailwind CSS + Custom Glassmorphism |
| **Data Fetching** | SWR (auto-refresh setiap 5 detik) |
| **Ikon** | Lucide React |
| **Font** | Inter + JetBrains Mono (Google Fonts) |
| **Tema** | Dark mode eksklusif |

### Komponen Utama

- **`TopNav`** — Navigation bar dengan brand, live indicator, dan tanggal
- **`MetricCard`** — Kartu statistik dengan animasi slide-in (Total Akses, Diizinkan, Ditolak, Tingkat Sukses)
- **`TimelineFeed`** — Feed riwayat akses bergaya timeline dengan indikator warna per status
- **`StatusBadge`** — Badge visual GRANTED (hijau) / DENIED (merah)
- **`GlassCard`** — Container glass-effect yang reusable

### Fitur Dashboard

- 📡 **Auto-refresh** data setiap 5-10 detik (tanpa perlu reload manual)
- 🎭 **Demo mode** otomatis aktif saat backend belum terhubung
- 📱 **Responsive** — Tampil optimal di desktop maupun mobile
- 🌊 **Micro-animations** — Transisi halus saat data berubah

---

## 🛠️ Tech Stack

| Layer | Teknologi | Versi |
| :--- | :--- | :--- |
| **IoT Device** | ESP32 DevKit C V4 | — |
| **Simulator** | Wokwi | Online |
| **Backend** | NestJS | ^10.4 |
| **Frontend** | Next.js | 14 |
| **AI Service** | FastAPI (Python) | — |
| **Database** | MySQL | — |
| **ORM** | Prisma | ^5.20 |
| **Styling** | Tailwind CSS | ^3 |
| **Data Fetching** | SWR | — |
| **HTTP Client** | Axios (backend), Fetch API (frontend) | — |
| **Tunneling** | ngrok / localtunnel | — |
| **Monorepo** | npm Workspaces | — |

---

## 📝 Catatan Pengembangan

### Kenapa Pakai Tunneling (ngrok / localtunnel)?

Karena **Wokwi berjalan di browser/cloud**, ESP32 di Wokwi tidak bisa mengakses `localhost` atau `127.0.0.1` di komputer kita secara langsung. Tunneling service membuat "jembatan" yang mengekspos server lokal ke URL publik yang bisa diakses dari mana saja, termasuk dari cloud Wokwi.

### Kenapa Pakai `http://` dan Bukan `https://`?

Library `HTTPClient` pada ESP32 (di Wokwi) tidak mendukung verifikasi sertifikat SSL secara default. Menggunakan `https://` akan menyebabkan error SSL handshake (kode `-1`). Protokol `http://` menghindari masalah ini dan jauh lebih ringan untuk mikrokontroler.

### Mekanisme Auto-Reset Status Pintu

Saat status pintu diubah menjadi `open_door` (baik dari verifikasi wajah maupun trigger manual), server otomatis mengembalikan status ke `lock` begitu ESP32 membaca status tersebut via polling `GET /api/access/status`. Ini mencegah relay terpicu berulang kali pada setiap interval polling.

---

## 👥 Tim Pengembang

<table>
  <tr>
    <td align="center"><strong>Akhmat Qavidhufahmi</strong><br><sub>G1A023070</sub></td>
    <td align="center"><strong>Robi Septian Subhan</strong><br><sub>G1A023060</sub></td>
    <td align="center"><strong>Muhammad Ripal Rabbani</strong><br><sub>G1A023064</sub></td>
    <td align="center"><strong>Azzahra Faranisa</strong><br><sub>G1A023010</sub></td>
  </tr>
</table>


---

## 📄 Lisensi

Proyek ini dikembangkan untuk keperluan **tugas akademik** mata kuliah Internet of Things (IoT).

---

<p align="center">
  <strong>🔐 BioAccess</strong> — <em>Smart Room Security, Powered by Biometrics & IoT</em>
</p>
