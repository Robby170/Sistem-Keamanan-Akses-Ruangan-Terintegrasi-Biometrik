#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BMP280.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>

#define LEBAR_LAYAR        128
#define TINGGI_LAYAR       64
#define ALAMAT_OLED        0x3C
#define PIN_LED_STATUS     2
#define PIN_WAKEUP_TOMBOL  GPIO_NUM_15
#define DURASI_TIDUR_DETIK 10

Adafruit_SSD1306 display(LEBAR_LAYAR, TINGGI_LAYAR, &Wire, -1);
Adafruit_BMP280 bmp;

// --- VARIABEL PERSISTEN DI RTC SLOW MEMORY ---
// Variabel ini TETAP TERJAGA nilainya selama siklus Deep Sleep!
RTC_DATA_ATTR int   nomorSiklusBoot        = 0;
RTC_DATA_ATTR float riwayatSuhuTerakhir    = 0.0f;
RTC_DATA_ATTR float riwayatTekananTerakhir = 0.0f;

// Variabel Penyimpan Ekstrem Cuaca
RTC_DATA_ATTR bool  rekorTersedia = false;
RTC_DATA_ATTR float suhuMaks      = 0.0f;
RTC_DATA_ATTR float suhuMin       = 0.0f;

// -------------------------------------------------------
// Fungsi: cetak info wakeup ke Serial Monitor
// -------------------------------------------------------
void cetakDiagnostikWakeup() {
  esp_sleep_wakeup_cause_t alasan = esp_sleep_get_wakeup_cause();
  Serial.printf("\n========================================\n");
  Serial.printf("[RTC] Siklus Bangun Ke-%d\n", nomorSiklusBoot);
  switch (alasan) {
    case ESP_SLEEP_WAKEUP_TIMER:
      Serial.println("[RTC WAKEUP] Pemicu: Pewaktu Internal (RTC Timer)");
      break;
    case ESP_SLEEP_WAKEUP_EXT0:
      Serial.println("[RTC WAKEUP] Pemicu: Tombol Darurat Luar (EXT0 pada GPIO 15)");
      break;
    default:
      Serial.println("[RTC WAKEUP] Pemicu: Power-on Reset / Boot Pertama");
      break;
  }
  Serial.printf("[RTC MEM] Riwayat Siklus Lalu -> Suhu: %.2f C | Tekanan: %.2f hPa\n",
                riwayatSuhuTerakhir, riwayatTekananTerakhir);
  if (rekorTersedia) {
    Serial.printf("[RTC MEM] Ekstrem Sebelumnya -> Min: %.2f C | Maks: %.2f C\n",
                  suhuMin, suhuMaks);
  }
}

// -------------------------------------------------------
// Fungsi: tampilkan data ke layar OLED SSD1306
// -------------------------------------------------------
void perbaruiTampilanOled(float t, float p, float alt, int siklus,
                          const char* pemicu, float tMin, float tMaks) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  // Baris Judul
  display.setCursor(0, 0);
  display.printf("UNIB IoT - CUACA");
  display.drawLine(0, 9, 127, 9, SSD1306_WHITE);

  // Parameter Lingkungan
  display.setCursor(0, 12);
  display.printf("Suhu    : %.1f C", t);
  display.setCursor(0, 21);
  display.printf("Tekanan : %.1f hPa", p);
  display.setCursor(0, 30);
  display.printf("Elevasi : %.1f m", alt);

  // Baris Status
  display.drawLine(0, 40, 127, 40, SSD1306_WHITE);
  display.setCursor(0, 43);
  display.printf("#%d | %s", siklus, pemicu);

  // Baris Rekor Ekstrem
  display.setCursor(0, 54);
  display.printf("Min:%.1fC Max:%.1fC", tMin, tMaks);

  display.display();
}

// -------------------------------------------------------
// Fungsi: serialisasi & cetak JSON ke Serial Monitor
// -------------------------------------------------------
void cetakJson(float suhu, float tekanan, float elevasi, int siklus,
               const char* pemicu) {
  JsonDocument doc;
  doc["device_id"]    = "esp32-weather-st01";
  doc["boot_count"]   = siklus;
  doc["wakeup_cause"] = pemicu;
  doc["temp_c"]       = serialized(String(suhu, 2));
  doc["pressure_hpa"] = serialized(String(tekanan, 2));
  doc["altitude_m"]   = serialized(String(elevasi, 1));
  doc["prev_temp_c"]  = serialized(String(riwayatSuhuTerakhir, 2));
  doc["min_temp_c"]   = serialized(String(suhuMin, 2));
  doc["max_temp_c"]   = serialized(String(suhuMaks, 2));
  serializeJson(doc, Serial);
  Serial.println();
}

// -------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(100); // Stabilisasi serial

  pinMode(PIN_LED_STATUS, OUTPUT);
  digitalWrite(PIN_LED_STATUS, HIGH); // LED MENYALA: FASE AKTIF

  nomorSiklusBoot++;
  cetakDiagnostikWakeup();

  Wire.begin(21, 22); // SDA=21, SCL=22

  // ---- Inisialisasi OLED ----
  bool oledOk = display.begin(SSD1306_SWITCHCAPVCC, ALAMAT_OLED);
  if (!oledOk) {
    Serial.println("[OLED] Gagal menemukan layar SSD1306!");
  }

  // ---- Inisialisasi BMP280 ----
  float suhu, tekanan, elevasi;
  bool sensorOk = bmp.begin(0x76);

  if (!sensorOk) {
    // Sensor tidak terdeteksi (terjadi di Wokwi karena wokwi-bmp280
    // belum didukung di engine versi lokal — gunakan data simulasi)
    Serial.println("[SENSOR] BMP280 tidak terdeteksi @ 0x76 — pakai data simulasi.");
    // Simulasi: suhu naik 0.5 C per siklus, tekanan stabil
    suhu    = 25.0f + (nomorSiklusBoot * 0.5f);
    tekanan = 1013.25f - (nomorSiklusBoot * 0.2f);
    elevasi = bmp.readAltitude(1013.25); // akan 0 tapi tidak crash
    elevasi = (1.0f - powf(tekanan / 1013.25f, 0.190284f)) * 44330.0f;
  } else {
    bmp.setSampling(Adafruit_BMP280::MODE_FORCED,
                    Adafruit_BMP280::SAMPLING_X2,
                    Adafruit_BMP280::SAMPLING_X16,
                    Adafruit_BMP280::FILTER_X16,
                    Adafruit_BMP280::STANDBY_MS_500);
    bmp.takeForcedMeasurement();
    suhu    = bmp.readTemperature();
    tekanan = bmp.readPressure() / 100.0F;
    elevasi = bmp.readAltitude(1013.25);
  }

  // ---- Perbarui rekor ekstrem di RTC ----
  if (!rekorTersedia) {
    suhuMaks = suhu;
    suhuMin  = suhu;
    rekorTersedia = true;
  } else {
    if (suhu > suhuMaks) suhuMaks = suhu;
    if (suhu < suhuMin)  suhuMin  = suhu;
  }

  // ---- Label pemicu wakeup ----
  esp_sleep_wakeup_cause_t alasan = esp_sleep_get_wakeup_cause();
  const char* labelPemicu = (alasan == ESP_SLEEP_WAKEUP_EXT0) ? "EXT0 BTN" : "TIMER";

  // ---- Tampilkan ke OLED ----
  if (oledOk) {
    perbaruiTampilanOled(suhu, tekanan, elevasi, nomorSiklusBoot,
                         labelPemicu, suhuMin, suhuMaks);
  }

  // ---- Cetak JSON ke Serial ----
  cetakJson(suhu, tekanan, elevasi, nomorSiklusBoot, labelPemicu);

  // ---- Simpan ke RTC Memory untuk siklus berikutnya ----
  riwayatSuhuTerakhir    = suhu;
  riwayatTekananTerakhir = tekanan;

  // ---- Persiapan masuk Deep Sleep ----
  Serial.printf("[POWER] Menyiapkan Deep Sleep selama %d detik...\n",
                DURASI_TIDUR_DETIK);
  esp_sleep_enable_timer_wakeup((uint64_t)DURASI_TIDUR_DETIK * 1000000ULL);
  esp_sleep_enable_ext0_wakeup(PIN_WAKEUP_TOMBOL, 0);

  digitalWrite(PIN_LED_STATUS, LOW); // LED MATI: MEMASUKI DEEP SLEEP
  Serial.println("[POWER] Zzz... Memasuki Deep Sleep. Arus turun ke ~10-150 uA.");
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {
  // Loop kosong — arsitektur Deep Sleep penuh, loop tidak pernah tercapai
}
