<p align="center">
  <img src="https://img.shields.io/badge/ESP32-IoT-00979D?style=for-the-badge&logo=espressif&logoColor=white" alt="ESP32 IoT" />
  <img src="https://img.shields.io/badge/CoAP-RFC%207252-2563EB?style=for-the-badge" alt="CoAP RFC 7252" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.11" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Compose" />
  <img src="https://img.shields.io/badge/Wokwi-ESP32%20Simulation-7C3AED?style=for-the-badge" alt="Wokwi simulation" />
</p>

<h1 align="center">📡 CoAP & IoT Protocol Benchmark</h1>

<p align="center">
  <strong>Praktikum Minggu 7 — sensor air, aktuator sirene, CoAP Observe, dan benchmark HTTP, MQTT, serta CoAP.</strong>
</p>

<p align="center"><em>Teknologi Internet of Things · Lab 5 · Prodi S1 Informatika FT UNIB</em></p>

---

## Ringkasan

Proyek ini mengimplementasikan server dan klien CoAP dengan aiocoap, simulasi node ESP32 di Wokwi, serta pengukuran protokol melalui Docker. Eksperimen membandingkan HTTP/1.1, MQTT QoS 0/1, dan CoAP CON/NON pada tiga skenario jaringan menggunakan tc netem.

### Fitur

| Bagian | Implementasi |
| --- | --- |
| CoAP server | Discovery, GET/POST sensor air, PUT sirene, dan Observe tiap 3 detik |
| Battery C6 | GET tegangan/persentase baterai dan PUT ambang low_batt_v |
| Benchmark | 30 sampel × 6 variasi protokol pada skenario A/B/C |
| Analisis visual | CSV dan grafik P50/P95 RTT serta delivery ratio |
| Simulasi perangkat | ESP32 + HC-SR04 + LED sirene melalui Wokwi dan PlatformIO |
| Isolasi jaringan | Empat layanan Docker; NET_ADMIN hanya pada klien benchmark |

## Arsitektur

~~~mermaid
flowchart LR
    ESP[ESP32 di Wokwi<br/>HC-SR04 + LED sirene]
    BC[bench-client<br/>Python + tc netem]
    HTTP[HTTP server<br/>FastAPI :8000]
    MQ[Mosquitto<br/>MQTT :1883]
    COAP[CoAP server<br/>aiocoap UDP :5683]
    CSV[(benchmark_results.csv)]
    PLOT[Grafik PNG]

    BC -->|HTTP| HTTP
    BC -->|MQTT QoS 0/1| MQ
    BC -->|CoAP CON/NON| COAP
    BC --> CSV --> PLOT
    ESP -. simulasi node .-> COAP
~~~

> Simulasi Wokwi mendemonstrasikan sensor dan aktuator. Eksperimen protokol dan tc netem dijalankan terpisah di Docker.

## Struktur proyek

~~~text
Modul 7/
├── app/
│   ├── coap_server.py
│   ├── coap_client_demo.py
│   ├── benchmark_protocols.py
│   ├── http_server.py
│   └── plot_results.py
├── wokwi/
│   ├── diagram.json
│   ├── wokwi.toml
│   ├── platformio.ini
│   └── src/main.cpp
├── plots/                       # Grafik hasil benchmark
├── benchmark_results.csv        # Data hasil eksperimen
├── docker-compose.yml
├── Dockerfile
└── README.md
~~~

## Menjalankan layanan Docker

Jalankan perintah dari folder proyek:

~~~powershell
docker compose up -d --build
docker compose ps
~~~

Pastikan layanan http-server, mosquitto, coap-server, dan bench-client berstatus **Up**.

### Uji fitur CoAP

~~~powershell
# Discovery: menampilkan resource yang tersedia
docker compose exec bench-client python -m app.coap_client_demo --mode discover

# PUT sirene ON
docker compose exec bench-client python -m app.coap_client_demo --mode put --payload ON

# Observe: notifikasi sensor air kira-kira tiap 3 detik; hentikan dengan Ctrl+C
docker compose exec bench-client python -m app.coap_client_demo --mode observe
~~~

### Uji resource battery C6

~~~powershell
# Membaca tegangan, persentase, dan ambang baterai
docker compose exec bench-client python -m app.coap_client_demo --mode battery

# Mengubah ambang low battery menjadi 3.5 V
docker compose exec bench-client python -m app.coap_client_demo --mode battery-put --threshold 3.5

# Baca ulang untuk memverifikasi nilai
docker compose exec bench-client python -m app.coap_client_demo --mode battery
~~~

## Benchmark jaringan

Setiap protokol diuji dengan 30 sampel payload 60 byte. Jalankan skenario berurutan:

~~~powershell
# A — baseline, tanpa delay/loss
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label A_baseline_0loss_0ms

# B — delay 100 ms +/-20 ms, packet loss 5%
docker compose exec bench-client tc qdisc add dev eth0 root netem delay 100ms 20ms loss 5%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label B_cellular_5loss_100ms

# C — delay 200 ms +/-50 ms, packet loss 15%
docker compose exec bench-client tc qdisc change dev eth0 root netem delay 200ms 50ms loss 15%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label C_poor_15loss_200ms

# Wajib: hapus aturan netem setelah eksperimen
docker compose exec bench-client tc qdisc del dev eth0 root
~~~

### Hasil visual

Grafik berikut dibuat dari benchmark_results.csv yang dikumpulkan.

#### Skenario A — baseline

<p align="center">
  <img src="plots/A_baseline_0loss_0ms_rtt.png" alt="P50 dan P95 RTT skenario A" width="48%" />
  <img src="plots/A_baseline_0loss_0ms_delivery.png" alt="Delivery ratio skenario A" width="48%" />
</p>

#### Skenario B — loss 5%, delay 100 ms

<p align="center">
  <img src="plots/B_cellular_5loss_100ms_rtt.png" alt="P50 dan P95 RTT skenario B" width="48%" />
  <img src="plots/B_cellular_5loss_100ms_delivery.png" alt="Delivery ratio skenario B" width="48%" />
</p>

#### Skenario C — loss 15%, delay 200 ms

<p align="center">
  <img src="plots/C_poor_15loss_200ms_rtt.png" alt="P50 dan P95 RTT skenario C" width="48%" />
  <img src="plots/C_poor_15loss_200ms_delivery.png" alt="Delivery ratio skenario C" width="48%" />
</p>

Untuk membuat ulang grafik dan menyalin hasil ke Windows:

~~~powershell
docker compose exec bench-client python -m app.plot_results
docker cp lab5_bench_client:/app/plots ./plots
docker cp lab5_bench_client:/app/benchmark_results.csv ./benchmark_results.csv
~~~

### Catatan interpretasi

- Mean, P50, dan P95 dihitung dari permintaan yang berhasil.
- MQTT QoS 0 tidak menyediakan acknowledgement broker. Waktu publish yang tercatat bukan bukti bahwa aplikasi pelanggan menerima pesan; jelaskan batasan ini dalam analisis laporan.
- app_header_bytes di CSV memakai estimasi ukuran header dari modul, bukan pengukuran packet capture. Untuk klaim overhead aktual, ukur paket dengan Wireshark/pcap.
- Baca delivery ratio bersama RTT dan jumlah sampel; kegagalan sampel dapat membuat persentil tidak mewakili semua percobaan.

## Simulasi Wokwi

Folder wokwi/ berisi rangkaian ESP32, sensor HC-SR04, dan LED sirene.

1. Buka folder wokwi sebagai workspace tersendiri di VS Code.
2. Jalankan **PlatformIO: Build**.
3. Buka diagram.json, lalu jalankan **Wokwi: Start Simulator**.
4. Ubah jarak HC-SR04 saat simulasi berjalan dan amati Serial Monitor.

Rumus contoh: tinggi air = 250 cm − jarak sensor ke permukaan. Alarm menyala saat tinggi air ≥150 cm, setara dengan jarak sensor ≤100 cm. Nilai 250 cm adalah asumsi tinggi wadah simulasi.

## Menyimpan hasil ke GitHub

CSV, grafik PNG, diagram.json, dan source code termasuk hasil proyek. Jika .gitignore mengecualikan CSV atau grafik, tambahkan secara paksa:

~~~powershell
git add "Modul 7"
git add -f "Modul 7/benchmark_results.csv" "Modul 7/plots"
git commit -m "Tambah praktikum CoAP Modul 7"
git push origin main
~~~

## Menghentikan Docker

~~~powershell
docker compose down
~~~

---

<p align="center">
  <strong>Lab 5 · CoAP & Protocol Benchmarking</strong><br />
  <sub>Teknologi Internet of Things — FT UNIB</sub>
</p>
