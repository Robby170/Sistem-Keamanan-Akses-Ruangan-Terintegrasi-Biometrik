# Lab 5 IoT: CoAP dan Benchmarking Protokol

Proyek ini mengimplementasikan ceklis praktikum 3.3 pada PDF: empat layanan Docker, CoAP discovery/Observe/PUT, benchmarking HTTP/MQTT/CoAP pada tiga kondisi jaringan, ekspor CSV, grafik, dan resource battery C6. Folder wokwi/ berisi simulasi node ESP32 air dan alarm; Docker benchmarking dijalankan dari folder utama melalui VS Code.

## Kebutuhan
- Docker Desktop dengan Docker Compose v2
- VS Code
- Untuk simulasi Wokwi: Wokwi Web atau ekstensi Wokwi VS Code

## Jalankan empat layanan
Di terminal VS Code pada folder proyek:

~~~powershell
docker compose up -d --build
docker compose ps
~~~

Empat layanan: http-server (TCP 8000), mosquitto (TCP 1883), coap-server (UDP 5683), dan bench-client. Hak NET_ADMIN hanya diberikan kepada bench-client; aturan tc tidak dipasang pada host.

## Uji fitur CoAP
~~~powershell
docker compose exec bench-client python -m app.coap_client_demo --host coap-server --mode discover
docker compose exec bench-client python -m app.coap_client_demo --host coap-server --mode put --payload ON
docker compose exec bench-client python -m app.coap_client_demo --host coap-server --mode observe
~~~

Observe mengirim notifikasi setiap tiga detik. Hentikan dengan Ctrl+C.

### C6 battery
~~~powershell
docker compose exec bench-client python -m app.coap_client_demo --mode battery
docker compose exec bench-client python -m app.coap_client_demo --mode battery-put --threshold 3.5
docker compose exec bench-client python -m app.coap_client_demo --mode discover
~~~

GET /sensor/battery memberi voltage_v, percent, batas low_batt_v, dan status low. PUT menerima JSON {"low_batt_v": 3.5} dengan rentang 2.0-4.2 V.

## Benchmark skenario A, B, C
Setiap skenario mengirim 30 sampel payload 60 byte/protokol. Jalankan berurutan:

~~~powershell
# A: baseline
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label A_baseline_0loss_0ms
# B: delay 100 ms +/-20 ms, loss 5%
docker compose exec bench-client tc qdisc add dev eth0 root netem delay 100ms 20ms loss 5%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label B_cellular_5loss_100ms
# C: delay 200 ms +/-50 ms, loss 15%
docker compose exec bench-client tc qdisc change dev eth0 root netem delay 200ms 50ms loss 15%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label C_poor_15loss_200ms
# Wajib reset netem setelah eksperimen
docker compose exec bench-client tc qdisc del dev eth0 root
~~~

Jika eksperimen terhenti sebelum reset, tetap jalankan perintah tc qdisc del. Hasil ditulis ke benchmark_results.csv di folder proyek. Skrip mengukur Mean/P50/P95 RTT dan delivery ratio. Untuk MQTT, RTT adalah waktu publish sampai broker mengakui QoS yang diminta; MQTT QoS 0 tidak menjamin penerimaan aplikasi pelanggan.

Angka AppHdr pada CSV adalah nilai pendekatan tabel modul (HTTP 185 B, MQTT QoS 0/1 32/34 B, CoAP 18 B), bukan hasil capture paket. Jelaskan sebagai estimasi; gunakan Wireshark/pcap jika laporan meminta ukuran aktual.

## Buat grafik C3
~~~powershell
docker compose exec bench-client python -m app.plot_results
docker cp lab5_bench_client:/app/plots ./plots
docker cp lab5_bench_client:/app/benchmark_results.csv ./benchmark_results.csv
~~~

Setiap skenario menghasilkan dua PNG: P50 vs P95 RTT dan delivery ratio.

## Jalankan Wokwi
Buka folder wokwi sebagai folder tersendiri di VS Code, bukan folder induk. Pasang PlatformIO IDE dan Wokwi Simulator, Build proyek ESP32, lalu mulai simulator. Panduan lengkap ada di wokwi/README.md. Proyek tersebut mensimulasikan sensor air HC-SR04 dan LED sirene; benchmark protokol/netem tetap dijalankan lewat Docker dari folder utama.

## Referensi perintah pengujian (PowerShell)

Jalankan semua perintah berikut dari terminal VS Code yang lokasinya di folder proyek C:\IOT\modul 7. Perintah Docker mengontrol stack; komentar setelah tanda # menjelaskan fungsinya.

### 1. Periksa Docker dan hidupkan stack

~~~powershell
docker --version
# Memastikan Docker CLI sudah terpasang dan bisa ditemukan.

docker compose version
# Memastikan Docker Compose tersedia.

docker compose up -d --build
# Membangun image proyek bila perlu, lalu menyalakan empat layanan di background.

docker compose ps
# Melihat status. Keempat layanan seharusnya berstatus Up.
~~~

### 2. Uji CoAP dasar dan C6 battery

~~~powershell
docker compose exec bench-client python -m app.coap_client_demo --mode discover
# GET /.well-known/core: melihat resource CoAP; pastikan sensor/water,
# actuator/siren, dan sensor/battery tercantum.

docker compose exec bench-client python -m app.coap_client_demo --mode put --payload ON
# PUT /actuator/siren: mengubah sirene ke ON; respons yang diharapkan 2.04 Changed.

docker compose exec bench-client python -m app.coap_client_demo --mode observe
# Observe /sensor/water: menampilkan [OBS PUSH] kira-kira tiap tiga detik.
# Tekan Ctrl+C untuk menghentikannya.

docker compose exec bench-client python -m app.coap_client_demo --mode battery
# GET /sensor/battery: membaca voltage_v, percent, dan low_batt_v.

docker compose exec bench-client python -m app.coap_client_demo --mode battery-put --threshold 3.5
# PUT /sensor/battery: mengubah ambang tegangan rendah menjadi 3.5 V.

docker compose exec bench-client python -m app.coap_client_demo --mode battery
# GET ulang untuk memastikan low_batt_v bernilai 3.5.
~~~

### 3. Jalankan benchmark A, B, C

Jalankan sesuai urutan. Jangan lupa reset netem setelah skenario C agar emulasi tidak tertinggal.

~~~powershell
# A - baseline tanpa delay dan packet loss
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label A_baseline_0loss_0ms

# B - delay 100 ms dengan variasi 20 ms dan loss 5%
docker compose exec bench-client tc qdisc add dev eth0 root netem delay 100ms 20ms loss 5%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label B_cellular_5loss_100ms

# C - ubah aturan jaringan menjadi delay 200 ms, variasi 50 ms, loss 15%
docker compose exec bench-client tc qdisc change dev eth0 root netem delay 200ms 50ms loss 15%
docker compose exec bench-client python -m app.benchmark_protocols --samples 30 --label C_poor_15loss_200ms

# Reset wajib: hapus delay/loss dari interface eth0 klien benchmark
docker compose exec bench-client tc qdisc del dev eth0 root
~~~

Setiap benchmark menguji enam variasi: HTTP Close/Keep-Alive, MQTT QoS 0/1, dan CoAP CON/NON. Gunakan 30 sampel agar sesuai modul. Pesan DeprecationWarning aiocoap bukan kegagalan jika hasil tercetak dan CSV tersimpan.

### 4. Buat dan salin hasil

~~~powershell
docker compose exec bench-client python -m app.plot_results
# Membuat grafik untuk tiap skenario di CSV: RTT P50/P95 dan delivery ratio.

docker cp lab5_bench_client:/app/plots ./plots
# Menyalin folder grafik PNG dari kontainer ke folder proyek Windows.

docker cp lab5_bench_client:/app/benchmark_results.csv ./benchmark_results.csv
# Menyalin data benchmark dari kontainer ke folder proyek Windows.
~~~

Hasil akhirnya berada di benchmark_results.csv dan folder plots. Simpan screenshot output discovery, PUT, Observe, battery, benchmark, serta grafik sebagai bukti praktikum.

### 5. Log, pemulihan, dan mematikan stack

~~~powershell
docker compose logs --tail 50 coap-server
# Menampilkan 50 baris log terakhir server CoAP untuk membantu mencari error.

docker compose up -d --build
# Membangun ulang dan menyalakan kembali setelah perubahan Dockerfile/dependensi.

docker compose down
# Menghentikan dan menghapus kontainer serta jaringan proyek setelah praktikum selesai.
~~~

Jika benchmark terputus saat skenario B/C, jalankan reset tc qdisc del di atas. Pesan bahwa qdisc tidak ada berarti emulasi sudah bersih.
