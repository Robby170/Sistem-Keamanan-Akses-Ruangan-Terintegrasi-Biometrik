## Praktikum Teknologi Internet of Things (IoT) – Modul 6

## 1. Deskripsi Praktikum
Praktikum Minggu 6 membahas implementasi komunikasi Internet of Things (IoT) menggunakan protokol MQTT (Message Queuing Telemetry Transport).
Pada praktikum ini digunakan Mosquitto sebagai MQTT Broker yang berfungsi sebagai perantara komunikasi antara publisher dan subscriber. Implementasi dilakukan menggunakan ESP32 melalui simulasi Wokwi serta program Python.
Materi yang dipelajari meliputi mekanisme komunikasi Publish/Subscribe, penggunaan wildcard topic, Quality of Service (QoS), Retained Message, Persistent Session, dan Last Will and Testament (LWT).
Selain itu, dilakukan pengamatan paket komunikasi MQTT untuk memahami proses pertukaran pesan antara perangkat dan broker.

## 2. Tujuan Praktikum
1. Memahami konsep komunikasi MQTT dengan mekanisme Publish/Subscribe.
2. Mengimplementasikan Mosquitto sebagai MQTT Broker.
3. Memahami penggunaan wildcard `+` dan `#` pada topic MQTT.
4. Menguji tingkat Quality of Service (QoS) 0, 1, dan 2.
5. Memahami penggunaan Retained Message dan Persistent Session.
6. Mengimplementasikan Last Will and Testament (LWT).
7. Melakukan simulasi komunikasi MQTT menggunakan ESP32 dan Wokwi.
8. Melakukan monitoring dan analisis paket komunikasi MQTT.

## 3. Struktur Folder Proyek
Berikut merupakan struktur direktori proyek Modul 6:

```text
Modul 6/
│
├── .vscode/
│
├── docs/
│   ├── laporan-lab04-minggu-06.md
│   └── desain-topik-mqtt.md
│
├── esp32_wokwi/
│   ├── src/
│   │   └── main.cpp
│   ├── diagram.json
│   ├── platformio.ini
│   └── wokwi.toml
│
├── logs/
│
├── mosquitto/
│   └── config/
│       └── mosquitto.conf
│
├── python_tools/
│   ├── count_mqtt_packets.py
│   ├── mqtt_device_sim.py
│   ├── mqtt_monitor_sub.py
│   └── requirements.txt
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 4. Teknologi dan Perangkat yang Digunakan
| Teknologi | Fungsi |
|---|---|
| ESP32 | Mikrokontroler untuk implementasi komunikasi IoT |
| Wokwi | Simulator perangkat ESP32 |
| MQTT | Protokol komunikasi berbasis Publish/Subscribe |
| Mosquitto | MQTT Broker |
| Docker Compose | Menjalankan layanan Mosquitto |
| Python | Membuat program simulasi dan monitoring MQTT |
| Paho MQTT | Library Python untuk komunikasi MQTT |
| PlatformIO | Lingkungan pengembangan firmware ESP32 |
| MQTT Explorer | Memantau topic dan pesan MQTT |

## 5. Penjelasan Struktur dan File
### A. Folder `esp32_wokwi/`
Berisi proyek firmware ESP32 yang digunakan untuk simulasi komunikasi MQTT menggunakan Wokwi.
File di dalamnya:
- `src/main.cpp`: Program utama ESP32.
- `diagram.json`: Konfigurasi rangkaian simulasi Wokwi.
- `platformio.ini`: Konfigurasi proyek PlatformIO.
- `wokwi.toml`: Konfigurasi integrasi Wokwi.

### B. Folder `mosquitto/`
Berisi konfigurasi MQTT Broker.

File `config/mosquitto.conf` digunakan untuk mengatur layanan Mosquitto, termasuk konfigurasi listener dan pencatatan log komunikasi MQTT.

### C. Folder `python_tools/`
Berisi program Python untuk mendukung pengujian komunikasi MQTT.

| File | Keterangan |
|---|---|
| `mqtt_monitor_sub.py` | Program subscriber untuk menerima dan memantau pesan MQTT, termasuk wildcard, QoS, Retained Message, Persistent Session, dan deteksi LWT. |
| `mqtt_device_sim.py` | Program simulasi perangkat MQTT untuk pengujian QoS, LWT, dan pengiriman pesan. |
| `count_mqtt_packets.py` | Program untuk menghitung paket PUBACK, PUBREC, PUBREL, dan PUBCOMP dari log broker. |
| `requirements.txt` | Daftar library Python yang dibutuhkan, termasuk Paho MQTT. |

### D. Folder `docs/`
Berisi dokumentasi dan laporan praktikum.

- `laporan-lab04-minggu-06.md`: Template laporan praktikum yang memuat Tabel 3.1, Tabel 3.2, dan pertanyaan C1–C6.
- `desain-topik-mqtt.md`: Dokumen desain topic MQTT untuk kebutuhan implementasi sistem.

### E. Folder `logs/`
Digunakan untuk menyimpan hasil log pengujian MQTT, termasuk log eksperimen QoS 0, QoS 1, dan QoS 2.

### F. File `docker-compose.yml`
Digunakan untuk menjalankan Mosquitto Broker melalui Docker Compose dengan konfigurasi layanan MQTT pada port 1883 dan WebSocket pada port 9001.

### G. File `.gitignore`
Digunakan untuk menentukan file dan folder yang tidak perlu disertakan dalam pengelolaan versi Git.

## 6. Persiapan Lingkungan Praktikum
### A. Perangkat Lunak

Pastikan perangkat telah memiliki:
- Visual Studio Code.
- Python 3.
- Docker dan Docker Compose.
- PlatformIO IDE.
- Wokwi Simulator.
- MQTT Explorer.

### B. Instalasi Dependensi Python
Buka folder proyek Modul 6 melalui Visual Studio Code.
Buat virtual environment menggunakan perintah:

```bash
python -m venv .venv
```

Aktifkan virtual environment pada Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Instal library yang dibutuhkan:

```bash
pip install -r python_tools/requirements.txt
```

## 7. Pelaksanaan Eksperimen
### Eksperimen 1 — MQTT Broker dan Wildcard

Eksperimen ini bertujuan memahami komunikasi Publish/Subscribe serta penggunaan wildcard `+` dan `#`.

Jalankan Mosquitto Broker:

```bash
docker compose up
```

Pada terminal lain, jalankan subscriber:

```bash
python python_tools/mqtt_monitor_sub.py --topic "unib/rejang-lebong/kebun-kopi/#" --qos 2
```

Kemudian jalankan simulator perangkat:

```bash
python python_tools/mqtt_device_sim.py --qos 1
```

Pengujian wildcard:
- `+` digunakan untuk mencocokkan satu level topic.
- `#` digunakan untuk mencocokkan beberapa level topic.

Contoh penggunaan:

```bash
--topic "unib/+/kebun-kopi/+/telemetry"
```

```bash
--topic "unib/rejang-lebong/#"
```

Monitoring pesan juga dapat dilakukan menggunakan MQTT Explorer dengan melakukan subscribe pada topic:

```text
unib/+ /#
```

### Eksperimen 2 — Quality of Service (QoS)
Eksperimen ini bertujuan membandingkan mekanisme pengiriman pesan pada QoS 0, QoS 1, dan QoS 2.
Sebelum memulai, hentikan monitor dari eksperimen sebelumnya agar log lebih mudah dianalisis.
Jalankan pengujian QoS 0:

```bash
docker compose restart mosquitto
python python_tools/mqtt_device_sim.py --qos 0 --count 5
docker compose logs --no-log-prefix mosquitto > logs/qos0.log
python python_tools/count_mqtt_packets.py logs/qos0.log --client sim01 --messages 5
```
Ulangi langkah tersebut dengan mengganti nilai QoS menjadi 1 dan 2.

Jenis paket yang diamati:
| QoS | Paket yang Diharapkan |
|---|---|
| QoS 0 | PUBLISH |
| QoS 1 | PUBLISH, PUBACK |
| QoS 2 | PUBLISH, PUBREC, PUBREL, PUBCOMP |

Hasil pengamatan digunakan untuk mengisi Tabel 3.1 pada laporan praktikum.

### Eksperimen 3 — Retained Message dan Last Will and Testament (LWT)
Eksperimen ini bertujuan memahami penyimpanan pesan terakhir dan mekanisme pemberitahuan ketika perangkat terputus secara tidak normal.
Jalankan subscriber:

```bash
python python_tools/mqtt_monitor_sub.py --qos 1
```

Kemudian jalankan simulator:

```bash
python python_tools/mqtt_device_sim.py --qos 1 --keepalive 10 --crash-after 15
```

Pada pengujian ini diamati:
- Waktu perangkat mengalami crash.
- Waktu broker menerbitkan pesan LWT.
- Selisih waktu antara crash dan penerbitan LWT.
- Status perangkat offline yang dikirimkan melalui pesan retained.

Pengujian pembanding dilakukan dengan menjalankan simulator tanpa parameter `--crash-after`, kemudian menghentikannya menggunakan Ctrl+C.
Penghentian secara normal memungkinkan perangkat mengirimkan DISCONNECT sehingga LWT tidak diterbitkan.

**Catatan:** Mode `--crash-mode silent` digunakan untuk mempertahankan socket tetap terbuka tanpa PINGREQ sehingga broker mendeteksi timeout berdasarkan Keep Alive. Mode `--crash-mode exit` dapat digunakan sebagai pembanding ketika koneksi TCP ditutup secara langsung.

### Eksperimen 4 — Persistent Session dan ESP32 Wokwi
**A. Persistent Session**
Persistent Session digunakan untuk mempertahankan sesi subscriber sehingga pesan yang memenuhi ketentuan dapat disimpan broker ketika subscriber sedang offline.
Jalankan subscriber dengan konfigurasi persistent:

```bash
python python_tools/mqtt_monitor_sub.py --persistent --client-id tim01-sub --qos 1
```

Setelah subscriber berhasil terhubung dan menerima SUBACK, hentikan menggunakan Ctrl+C.

Kirim pesan ketika subscriber offline:

```bash
python python_tools/mqtt_device_sim.py --qos 1 --count 4 --interval 1
```

Jalankan kembali subscriber menggunakan client ID yang sama:

```bash
python python_tools/mqtt_monitor_sub.py --persistent --client-id tim01-sub --qos 1
```

Amati nilai SessionPresent dan jumlah pesan tertunda yang diterima.

Pengujian dapat diulangi menggunakan client ID berbeda dan QoS 0 untuk membandingkan hasil pengiriman pesan.

**B. Simulasi ESP32 dengan Wokwi**
Firmware ESP32 dijalankan melalui PlatformIO dan Wokwi Simulator.
Langkah pengujian:

1. Buka folder `esp32_wokwi/` pada Visual Studio Code.
2. Jalankan proses build menggunakan PlatformIO.
3. Buka Command Palette dan pilih `Wokwi: Start Simulator`.
4. Pastikan konfigurasi broker MQTT pada firmware sudah sesuai.

Untuk simulasi Wokwi berbasis cloud, firmware menggunakan broker publik `broker.hivemq.com` karena simulator cloud tidak dapat langsung mengakses broker Docker lokal pada laptop.
Ubah nilai `GROUP_ID` pada `main.cpp` menjadi identitas unik kelompok.
Pada MQTT Explorer, hubungkan ke:

```text
Host : broker.hivemq.com
Port : 1883
```

Lakukan subscribe:

```text
unib/<GROUP_ID>/#
```

Pengujian kendali LED dilakukan dengan mengirim pesan `ON` atau `OFF` menggunakan QoS 1 dan retain off pada topic:

```text
unib/<GROUP_ID>/kebun-kopi/node01/cmd/pump
```

LED yang terhubung pada GPIO26 akan berubah sesuai perintah.
Pengujian tambahan dilakukan dengan memutar potensiometer hingga nilai di bawah 30%. Kondisi tersebut digunakan untuk menguji proteksi kering dan menghasilkan pesan peringatan pada topic `alert`.

### Eksperimen 5 — Verifikasi dan Pengumpulan Git
Setelah seluruh eksperimen selesai, pastikan dokumentasi dan hasil pengujian sudah disimpan pada direktori proyek.
Tambahkan file ke Git:

```bash
git add .
```

Buat commit:

```bash
git commit -m "Lab-4 Minggu 6: MQTT QoS, LWT, ESP32, dan laporan"
```

Kirim perubahan ke repository GitHub:

```bash
git push origin main
```

Lengkapi laporan pada:

```text
docs/laporan-lab04-minggu-06.md
```

Laporan memuat hasil pengukuran Tabel 3.1–3.2 serta jawaban pertanyaan C1–C6.

## 8. Pemetaan Ceklis Verifikasi 3.3
| No. | Unjuk Kerja | Implementasi |
|---|---|---|
| 1 | Broker Docker aktif dan penggunaan wildcard `+` dan `#` | Eksperimen 1 |
| 2 | Pengujian QoS 0/1/2 dan Persistent Session | Eksperimen 2 dan 4 |
| 3 | Pengujian LWT dengan status offline dan Retained Message | Eksperimen 3 |
| 4 | Kendali LED ESP32 melalui MQTT Explorer, pengujian C6, dan push Git | Eksperimen 4 dan 5 |

## 9. Pemecahan Masalah
| Permasalahan | Solusi |
|---|---|
| Simulator atau monitor gagal terhubung | Pastikan Mosquitto Broker sudah berjalan dan port 1883 tersedia. |
| Paket PUBACK atau PUBREC tidak muncul | Periksa konfigurasi `log_type all` pada `mosquitto.conf`. |
| Pesan retained lama masih muncul | Reset volume broker menggunakan `docker compose down -v`. Perhatikan bahwa perintah ini menghapus data volume broker. |
| Wokwi tidak dapat terhubung ke broker lokal | Gunakan broker publik HiveMQ sesuai konfigurasi firmware simulasi. |
| Rangkaian Wokwi tidak sesuai | Periksa kembali konfigurasi pin pada `diagram.json` dan firmware. |
