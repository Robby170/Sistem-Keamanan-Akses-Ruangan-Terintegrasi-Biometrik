# Praktikum Teknologi Internet of Things (IoT) – Modul 3

## 📌 Deskripsi Praktikum
Praktikum ini membahas komunikasi perangkat menggunakan protokol Inter-Integrated Circuit (I2C), integrasi sensor lingkungan BMP280, serta penggunaan layar OLED SSD1306 pada mikrokontroler ESP32.
Pada praktikum ini dikembangkan sistem monitoring stasiun cuaca mini berbasis ESP32 DevKit V1 yang mampu membaca suhu, tekanan atmosfer, dan estimasi ketinggian (elevasi). Data hasil pembacaan sensor ditampilkan melalui layar OLED SSD1306 dan dikirimkan dalam format JSON melalui Serial Monitor.
Selain itu, praktikum menerapkan arsitektur multitasking menggunakan FreeRTOS dengan pembagian tugas pada dua inti prosesor ESP32. Sistem juga dilengkapi mekanisme penghematan energi menggunakan Deep Sleep, Timer Wakeup, dan EXT0 Wakeup, serta penyimpanan data persisten menggunakan atribut `RTC_DATA_ATTR`.

## 🎯 Tujuan Praktikum
1. Memverifikasi keberadaan dan alamat perangkat pada bus I2C menggunakan program I2C Scanner.
2. Mengintegrasikan sensor lingkungan BMP280 dan layar OLED SSD1306 secara bersamaan melalui bus I2C.
3. Membangun arsitektur multitasking berbasis FreeRTOS dengan pembagian tugas pada dua inti prosesor ESP32.
4. Mengimplementasikan mekanisme Deep Sleep menggunakan RTC Timer Wakeup dan EXT0 Wakeup.
5. Memahami dan membuktikan persistensi data menggunakan variabel `RTC_DATA_ATTR` selama siklus Deep Sleep.

## 🛠️ Tools dan Teknologi
| Tools / Teknologi | Fungsi |
|---|---|
| Visual Studio Code | Code editor |
| PlatformIO IDE | Pengembangan firmware ESP32 |
| Wokwi Simulator | Simulasi rangkaian IoT |
| ESP32 DevKit V1 | Mikrokontroler |
| BMP280 | Sensor suhu dan tekanan atmosfer |
| OLED SSD1306 | Display informasi berukuran 128 × 64 piksel |
| Pushbutton | Tombol pemicu EXT0 Wakeup |
| LED Biru | Indikator status aktif dan Deep Sleep |
| I2C | Protokol komunikasi antarperangkat |
| FreeRTOS | Sistem operasi real-time untuk multitasking |
| Arduino Framework | Framework pemrograman |
| ArduinoJson | Serialisasi data JSON |
| Adafruit BMP280 | Library komunikasi sensor |
| Adafruit SSD1306 | Library pengendali OLED |
| Adafruit GFX | Library grafis OLED |
| Git & GitHub | Version control |

## 📂 Struktur Folder
```text
Modul 3/
├── .pio/
├── .vscode/
├── src/
│   └── main.cpp
├── .gitignore
├── diagram.json
├── platformio.ini
├── wokwi.toml
└── README.md
```

## 🧪 Materi dan Eksperimen
### 1. Komunikasi I2C dan I2C Scanner
- Memahami prinsip komunikasi I2C antara ESP32 sebagai Master dan perangkat sensor serta display sebagai Slave.
- Menggunakan GPIO 21 sebagai SDA dan GPIO 22 sebagai SCL.
- Melakukan pemindaian alamat perangkat menggunakan program I2C Scanner.
- Mengidentifikasi alamat I2C sensor BMP280 pada alamat 0x76 atau 0x77.
- Mengidentifikasi alamat OLED SSD1306 pada alamat 0x3C atau 0x3D.
- Memahami penggunaan bus I2C bersama untuk menghubungkan beberapa perangkat.

### 2. Integrasi Sensor BMP280 dan OLED SSD1306
- Mengintegrasikan sensor BMP280 dengan ESP32 melalui komunikasi I2C.
- Membaca data suhu dalam satuan Celsius.
- Membaca tekanan atmosfer dalam satuan hPa.
- Menghitung estimasi ketinggian atau elevasi dalam satuan meter.
- Menampilkan hasil pembacaan sensor pada OLED SSD1306 dengan resolusi 128 × 64 piksel.
- Mengatur tampilan informasi menggunakan library Adafruit GFX dan Adafruit SSD1306.

### 3. Implementasi FreeRTOS Dual-Core
- Memahami konsep multitasking menggunakan FreeRTOS pada ESP32.
- Membuat task menggunakan fungsi `xTaskCreatePinnedToCore()`.
- Menjalankan `TaskTampilanDanSerial` pada Core 0 untuk menangani tampilan OLED dan serialisasi JSON.
- Menjalankan proses utama pembacaan sensor pada Core 1.
- Menggunakan Mutex (`xSemaphoreCreateMutex()`) untuk mengatur akses bersama terhadap data sensor.
- Menganalisis pembagian tugas terhadap efisiensi dan responsivitas sistem.

### 4. Implementasi Deep Sleep dan RTC Wakeup
- Memahami mekanisme penghematan energi menggunakan mode Deep Sleep ESP32.
- Mengimplementasikan Timer Wakeup menggunakan `esp_sleep_enable_timer_wakeup()`.
- Mengatur durasi tidur selama 10 detik.
- Mengimplementasikan EXT0 Wakeup menggunakan tombol pada GPIO 15.
- Menggunakan LED pada GPIO 2 sebagai indikator kondisi aktif dan tidur.
- Mendeteksi sumber pemicu bangun menggunakan `esp_sleep_get_wakeup_cause()`.
- Mengamati perubahan konsumsi daya antara mode aktif dan Deep Sleep.

### 5. Penyimpanan Data Persisten RTC_DATA_ATTR
- Memahami karakteristik RTC Slow Memory pada ESP32.
- Menggunakan atribut `RTC_DATA_ATTR` untuk mempertahankan nilai variabel selama siklus Deep Sleep.
- Menyimpan nomor siklus boot (`nomorSiklusBoot`).
- Menyimpan riwayat suhu terakhir (`riwayatSuhuTerakhir`).
- Menyimpan riwayat tekanan terakhir (`riwayatTekananTerakhir`).
- Membuktikan bahwa data tetap tersimpan ketika ESP32 terbangun dari Deep Sleep.

## 🔌 Konfigurasi Pin ESP32
| Komponen | GPIO ESP32 | Fungsi |
|---|---|---|
| SDA BMP280 | GPIO 21 | Jalur data I2C |
| SCL BMP280 | GPIO 22 | Jalur clock I2C |
| SDA OLED SSD1306 | GPIO 21 | Jalur data I2C |
| SCL OLED SSD1306 | GPIO 22 | Jalur clock I2C |
| Pushbutton | GPIO 15 | EXT0 Wakeup |
| LED Biru | GPIO 2 | Indikator status aktif dan tidur |
| VCC Sensor dan OLED | 3V3 | Catu daya |
| GND Sensor dan OLED | GND | Ground |

**Catatan:** Sensor BMP280 dan OLED SSD1306 menggunakan jalur I2C yang sama, yaitu GPIO 21 (SDA) dan GPIO 22 (SCL). Kedua perangkat dibedakan berdasarkan alamat I2C masing-masing.

## ⚙️ Parameter Sistem
| Parameter | Nilai |
|---|---|
| Mikrokontroler | ESP32 DevKit V1 |
| Protokol komunikasi | I2C |
| Pin SDA | GPIO 21 |
| Pin SCL | GPIO 22 |
| Alamat BMP280 | 0x76 (atau 0x77) |
| Alamat OLED SSD1306 | 0x3C (atau 0x3D) |
| Resolusi OLED | 128 × 64 piksel |
| Pin EXT0 Wakeup | GPIO 15 |
| Pin LED Status | GPIO 2 |
| Durasi Deep Sleep | 10 detik |
| Core Task Tampilan | Core 0 |
| Core Proses Utama | Core 1 |
| Baud Rate Serial Monitor | 115200 |

## 📡 Output Program
Program menghasilkan dua bentuk keluaran utama, yaitu tampilan grafis melalui OLED SSD1306 dan telemetri JSON melalui Serial Monitor.
### 1. Tampilan OLED
Informasi yang ditampilkan pada layar OLED meliputi:
- Judul sistem monitoring cuaca UNIB.
- Suhu lingkungan dalam satuan Celsius.
- Tekanan atmosfer dalam satuan hPa.
- Estimasi elevasi dalam satuan meter.
- Nomor siklus boot.
- Informasi sumber pemicu bangun, seperti TIMER atau EXT0 BTN.

### 2. Telemetri JSON
Data dikirimkan melalui Serial Monitor dalam format JSON dengan beberapa parameter berikut:
- `device_id`: Identitas perangkat ESP32.
- `boot_count`: Jumlah siklus boot perangkat.
- `wakeup_cause`: Sumber pemicu bangun perangkat.
- `temp_c`: Data suhu lingkungan.
- `pressure_hpa`: Data tekanan atmosfer.
- `altitude_m`: Estimasi ketinggian.
- `prev_temp_c`: Riwayat suhu dari siklus sebelumnya.

## ▶️ Cara Menjalankan Proyek
1. Buka folder proyek menggunakan Visual Studio Code.
2. Pastikan ekstensi PlatformIO IDE sudah terpasang.
3. Pastikan library Adafruit BMP280, Adafruit SSD1306, Adafruit GFX, dan ArduinoJson telah dikonfigurasi pada `platformio.ini`.
4. Buka file `diagram.json` untuk melihat konfigurasi rangkaian Wokwi.
5. Jalankan proses Build melalui PlatformIO.
6. Jalankan simulasi menggunakan Wokwi Simulator.
7. Amati hasil pemindaian alamat I2C pada Serial Monitor.
8. Pastikan sensor dan OLED terdeteksi melalui bus I2C.
9. Amati informasi suhu, tekanan, dan elevasi pada layar OLED.
10. Perhatikan LED biru yang menyala ketika sistem aktif dan mati ketika memasuki Deep Sleep.
11. Tunggu Timer Wakeup selama 10 detik atau tekan pushbutton untuk menguji EXT0 Wakeup.
12. Amati perubahan nomor boot dan riwayat data sensor melalui Serial Monitor.

## 🚀 Pengembangan Sistem
Pada bagian analisis C6, praktikan diminta mengembangkan fitur **Penyimpan Ekstrem Cuaca** menggunakan memori RTC.
Fitur tambahan yang diminta meliputi:
- Menyimpan nilai suhu tertinggi (`suhuMaks`) sepanjang operasional perangkat.
- Menyimpan nilai suhu terendah (`suhuMin`) sepanjang operasional perangkat.
- Menggunakan `RTC_DATA_ATTR` agar data suhu ekstrem tetap tersimpan selama siklus Deep Sleep.
- Menampilkan informasi suhu tertinggi dan terendah pada bagian bawah layar OLED setiap kali perangkat terbangun.
- Membuktikan hasil implementasi melalui kode program dan tangkapan layar pengujian.
Implementasi fitur ini merupakan tugas pengembangan tambahan dan perlu dibuktikan melalui hasil pengujian.

*Praktikum Teknologi Internet of Things (IoT) – Minggu ke-3 | Lab-2.*
