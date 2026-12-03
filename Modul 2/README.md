# Praktikum Teknologi Internet of Things (IoT) – Modul 2

## 📌 Deskripsi Praktikum
Praktikum ini membahas implementasi antarmuka input dan output pada mikrokontroler ESP32 melalui penggunaan GPIO Digital, GPIO Analog (ADC), Pulse Width Modulation (PWM), serta integrasi sensor DHT22 dan sensor kelembapan tanah (Soil Moisture).
Pada praktikum ini dikembangkan prototipe sistem pengendali greenhouse kopi menggunakan ESP32 DevKit V1. Sistem dirancang untuk membaca kondisi suhu dan kelembapan udara, mengukur kelembapan tanah, serta mengendalikan aktuator pompa air dan kipas berdasarkan kondisi lingkungan.
Selain itu, diterapkan teknik kalibrasi dua titik terbalik (*inverse linear mapping*), penyaringan data menggunakan *Moving Average*, kendali histeresis untuk mengurangi gejala *chattering* pada relai, serta pengaturan PWM berdasarkan suhu yang dibaca oleh sensor DHT22.

## 🎯 Tujuan Praktikum
1. Merangkai antarmuka sensor digital DHT22 dan sensor analog Capacitive Soil Moisture menggunakan pin ESP32 yang aman dari konflik Wi-Fi dan pin strapping.
2. Mengimplementasikan kalibrasi dua titik terbalik menggunakan pembacaan tegangan `analogReadMilliVolts()` serta penyaringan derau Moving Average.
3. Menganalisis keunggulan algoritma kendali histeresis dua ambang dibandingkan kendali ambang tunggal dalam mencegah gejala chattering pada aktuator relai pompa.
4. Mengendalikan daya aktuator kipas atau indikator secara proporsional menggunakan periferal PWM (LEDC) pada ESP32.

## 🛠️ Tools dan Teknologi
| Tools / Teknologi | Fungsi |
|---|---|
| Visual Studio Code | Code editor |
| PlatformIO IDE | Pengembangan firmware ESP32 |
| Wokwi Simulator | Simulasi rangkaian IoT |
| ESP32 DevKit V1 | Mikrokontroler |
| DHT22 | Sensor suhu dan kelembapan udara |
| Capacitive Soil Moisture Sensor | Sensor kelembapan tanah |
| Potentiometer | Emulator sensor kelembapan tanah pada Wokwi |
| Relay Module | Aktuator pompa air |
| LED Hijau | Indikator pompa |
| LED Biru | Emulator kecepatan kipas PWM |
| Pushbutton | Tombol manual override |
| Arduino Framework | Framework pemrograman |
| DHT Sensor Library | Komunikasi dengan sensor DHT22 |
| Adafruit Unified Sensor | Library pendukung sensor |
| ArduinoJson | Serialisasi data JSON |
| Git & GitHub | Version control |

## 📂 Struktur Folder
```text
Modul 2/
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
### 1. Karakterisasi ADC1 dan Kalibrasi Sensor Soil Moisture
- Menggunakan GPIO 34 sebagai input analog ADC1.
- Membaca nilai analog menggunakan `analogRead()`.
- Membaca tegangan terkalibrasi menggunakan `analogReadMilliVolts()`.
- Menggunakan resolusi ADC 12-bit dengan rentang nilai 0–4095.
- Melakukan kalibrasi dua titik terbalik (*inverse linear mapping*) untuk mengubah tegangan sensor menjadi persentase kelembapan tanah.
- Menerapkan filter Moving Average dengan jendela lima sampel untuk mengurangi noise pembacaan sensor.

### 2. Eksperimen Kendali Histeresis Relai
- Mengimplementasikan kendali pompa menggunakan ambang tunggal sebesar 45%.
- Mengimplementasikan kendali histeresis dengan dua ambang, yaitu 35% untuk menyalakan pompa dan 60% untuk mematikan pompa.
- Mengamati perubahan status relai berdasarkan persentase kelembapan tanah.
- Membandingkan jumlah perpindahan status relai (`relay_switches`) antara kendali ambang tunggal dan histeresis.
- Menganalisis pengaruh histeresis terhadap gejala chattering dan umur kontak mekanis relai.

### 3. Eksperimen Kendali PWM dan Telemetri JSON
- Mengimplementasikan PWM menggunakan periferal LEDC ESP32.
- Mengatur frekuensi PWM sebesar 5 kHz dengan resolusi 8-bit (0–255).
- Mengatur kecerahan LED biru sebagai emulator kecepatan kipas berdasarkan suhu DHT22.
- Menggunakan rentang suhu 28°C hingga 38°C untuk pengaturan duty cycle PWM.
- Mengimplementasikan tombol manual override menggunakan pushbutton.
- Menghasilkan data telemetri dalam format JSON melalui Serial Monitor.

## 🔌 Konfigurasi Pin ESP32
| Komponen | GPIO ESP32 | Fungsi |
|---|---|---|
| DHT22 | GPIO 4 | Pembacaan suhu dan kelembapan udara |
| Soil Moisture / Potentiometer | GPIO 34 | Input analog ADC1 |
| Pushbutton | GPIO 15 | Manual override pompa |
| Relay Module | GPIO 26 | Kendali relai pompa |
| LED Hijau | GPIO 26 | Indikator pompa |
| LED Biru | GPIO 18 | Output PWM emulator kipas |

**Catatan:** GPIO 26 digunakan bersama untuk pengendalian relai pompa dan LED hijau sesuai skema rangkaian pada modul. GPIO 34 hanya digunakan sebagai input analog, sedangkan GPIO 15 merupakan pin strapping yang perlu diperhatikan saat implementasi perangkat keras fisik.

## ⚙️ Parameter Sistem
| Parameter | Nilai |
|---|---|
| Resolusi ADC | 12-bit |
| Rentang ADC | 0–4095 |
| Kalibrasi tanah kering | 2650 mV |
| Kalibrasi tanah basah | 1100 mV |
| Ukuran Moving Average | 5 sampel |
| Interval pembacaan sensor | 1000 ms |
| Ambang pompa ON | 35% |
| Ambang pompa OFF | 60% |
| Ambang kendali tunggal | 45% |
| Frekuensi PWM | 5000 Hz |
| Resolusi PWM | 8-bit |
| Rentang suhu kendali PWM | 28°C–38°C |
| Baud Rate Serial Monitor | 115200 |

## 📡 Output Program
Program menghasilkan telemetri dalam format JSON yang memuat informasi kondisi sensor dan status aktuator, antara lain:
- `device_id`: Identitas perangkat ESP32.
- `seq`: Nomor urut paket telemetri.
- `adc_raw`: Nilai pembacaan ADC mentah.
- `soil_mv_avg`: Nilai tegangan sensor tanah setelah filter Moving Average.
- `soil_pct`: Persentase kelembapan tanah.
- `temp_c`: Suhu udara dalam derajat Celsius.
- `air_hum_pct`: Persentase kelembapan udara.
- `pump_on`: Status pompa air.
- `relay_switches`: Jumlah perubahan status relai.
- `fan_pwm_pct`: Persentase keluaran PWM kipas.
- `ctrl_mode`: Mode kendali yang sedang digunakan, yaitu MANUAL, HYSTERESIS, atau SINGLE_THR.

## ▶️ Cara Menjalankan Proyek
1. Buka folder proyek menggunakan Visual Studio Code.
2. Pastikan ekstensi PlatformIO IDE sudah terpasang.
3. Pastikan library DHT Sensor, Adafruit Unified Sensor, dan ArduinoJson sudah dikonfigurasi pada `platformio.ini`.
4. Buka file `diagram.json` untuk melihat konfigurasi rangkaian Wokwi.
5. Jalankan proses Build melalui PlatformIO.
6. Jalankan simulasi menggunakan Wokwi Simulator.
7. Ubah nilai potensiometer untuk menguji perubahan kelembapan tanah.
8. Ubah suhu sensor DHT22 secara bertahap dari 26°C hingga 40°C untuk menguji respons PWM pada LED biru.
9. Tekan pushbutton GPIO 15 untuk menguji fitur manual override pompa.
10. Amati hasil pembacaan sensor dan status aktuator melalui Serial Monitor dengan baud rate 115200.

## 🚀 Pengembangan Sistem
Pada bagian analisis C6, praktikan diminta mengembangkan fitur *Pump Run-Time Safety Cut-Off* sebagai mekanisme perlindungan pompa.
Fitur tambahan yang diminta meliputi:
- Mendeteksi kondisi pompa menyala terus-menerus selama lebih dari 15 detik tanpa peningkatan nilai kelembapan tanah.
- Mematikan pompa secara otomatis ketika kondisi dry-run terdeteksi.
- Mengunci status kesalahan dengan kode `DRY_RUN_PROTECTION`.
- Mengaktifkan indikator peringatan berkedip.

*Praktikum Teknologi Internet of Things (IoT) – Minggu ke-2 | Lab-1.*
