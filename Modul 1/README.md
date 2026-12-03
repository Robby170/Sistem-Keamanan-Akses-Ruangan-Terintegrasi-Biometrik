# Praktikum Teknologi Internet of Things (IoT) – Modul 1

## 📌 Deskripsi Praktikum
Praktikum ini membahas pengenalan dan konfigurasi lingkungan pengembangan Internet of Things (IoT) menggunakan Visual Studio Code, PlatformIO IDE, Wokwi Simulator, serta Git dan GitHub.
Pada praktikum ini dilakukan pengembangan sistem IoT menggunakan ESP32 DevKit V1 yang terintegrasi dengan sensor DHT22, LED sebagai indikator peringatan, dan pushbutton sebagai tombol darurat.
Selain itu, dilakukan pengujian perbedaan mekanisme blocking menggunakan `delay()` dan non-blocking menggunakan `millis()`, serta implementasi serialisasi data telemetri dalam format JSON.

## 🎯 Tujuan Praktikum
1. Menginstal dan mengonfigurasi Visual Studio Code, PlatformIO IDE, dan Wokwi Simulator.
2. Membangun pengelolaan kode sumber menggunakan Git dan GitHub.
3. Merancang simulasi rangkaian ESP32, sensor DHT22, LED, dan pushbutton pada Wokwi.
4. Menganalisis perbedaan eksekusi program blocking dan non-blocking.
5. Menguji serialisasi payload telemetri menggunakan format JSON.

## 🛠️ Tools dan Teknologi
| Tools / Teknologi | Fungsi |
|---|---|
| Visual Studio Code | Code editor |
| PlatformIO IDE | Pengembangan firmware ESP32 |
| Wokwi Simulator | Simulasi perangkat IoT |
| ESP32 DevKit V1 | Mikrokontroler |
| DHT22 | Sensor suhu dan kelembapan |
| LED | Indikator peringatan |
| Pushbutton | Tombol darurat |
| Arduino Framework | Framework pemrograman |
| ArduinoJson | Serialisasi data JSON |
| Git & GitHub | Version control |

## 📂 Struktur Folder
```text
firmware/
├── .pio/
├── .vscode/
├── include/
├── lib/
├── src/
│   └── main.cpp
├── test/
├── .gitignore
├── diagram.json
├── platformio.ini
├── wokwi.toml
└── README.md
```

## 🧪 Materi dan Eksperimen
### 1. Instalasi dan Konfigurasi Toolchain
- Instalasi Visual Studio Code.
- Instalasi Python dan Git.
- Instalasi ekstensi PlatformIO IDE.
- Instalasi dan aktivasi Wokwi Simulator.

### 2. Konfigurasi Proyek ESP32 dan Wokwi
- Membuat proyek ESP32 DevKit V1 menggunakan PlatformIO.
- Mengonfigurasi file `platformio.ini`.
- Membuat file konfigurasi `wokwi.toml`.
- Merancang rangkaian virtual melalui `diagram.json`.
- Menghubungkan ESP32 dengan sensor DHT22, LED, dan pushbutton.

### 3. Analisis Blocking vs Non-Blocking
- Mengimplementasikan program blocking menggunakan `delay(2000)`.
- Mengimplementasikan program non-blocking menggunakan `millis()`.
- Menguji respons tombol darurat.
- Mengamati pembacaan sensor suhu dan kelembapan.
- Menghasilkan payload telemetri dalam format JSON.

### 4. Git dan GitHub
- Inisialisasi repository Git.
- Membuat struktur direktori proyek IoT.
- Mengonfigurasi `.gitignore`.
- Melakukan commit dan push ke GitHub.
- Menggunakan branch untuk pengelolaan kode proyek.

## 🔌 Konfigurasi Pin ESP32
| Komponen | Pin ESP32 |
|---|---|
| DHT22 | GPIO 4 |
| LED Merah | GPIO 2 |
| Pushbutton | GPIO 15 |

## ▶️ Cara Menjalankan Proyek
1. Buka folder proyek menggunakan Visual Studio Code.
2. Pastikan ekstensi PlatformIO IDE sudah terpasang.
3. Pastikan library yang dibutuhkan sudah dikonfigurasi melalui `platformio.ini`.
4. Buka PlatformIO dan jalankan proses Build.
5. Jalankan simulasi menggunakan Wokwi Simulator.
6. Amati keluaran data sensor dan respons tombol melalui Serial Monitor.
7. Gunakan baud rate 115200 untuk Serial Monitor.

📡 Output Program
Program menghasilkan data telemetri dalam format JSON yang berisi:
- `device_id`: Identitas perangkat ESP32.
- `seq`: Nomor urut paket.
- `uptime_ms`: Waktu aktif perangkat.
- `mode`: Mode blocking atau non-blocking.
- `temp_c`: Data suhu.
- `hum_pct`: Data kelembapan.
- `alert`: Status peringatan suhu.

*Praktikum Teknologi Internet of Things (IoT) – Minggu ke-1.*
