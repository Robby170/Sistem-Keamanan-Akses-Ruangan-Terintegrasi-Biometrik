#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";

const char* serverUrl = "http://pintu-iot-kampus.loca.lt/api/access/status";

const int relayPin = 4;

void setup() {
  Serial.begin(115200);
  
  pinMode(relayPin, OUTPUT);
  // Default LOW: LED Merah (NC) akan menyala (Standby / Terkunci)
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
  delay(3000); // Polling status ke NestJS setiap 3 detik
}

void cekAksesKeServer() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    
    // Header WAJIB untuk localtunnel agar tidak menampilkan halaman HTML reminder:
    http.addHeader("Bypass-Tunnel-Reminder", "true");
    http.addHeader("ngrok-skip-browser-warning", "true"); // Cadangan jika nanti pakai ngrok
    http.addHeader("Content-Type", "application/json");

    int httpResponseCode = http.GET();

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.print("[HTTP ");
      Serial.print(httpResponseCode);
      Serial.print("] Respons: ");
      Serial.println(response);

      // Cek apakah ada sinyal buka pintu
      if (response.indexOf("\"action\":\"open_door\"") >= 0 || response.indexOf("\"access_granted\":true") >= 0) {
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
  delay(4000); // Pintu terbuka selama 4 detik
  
  digitalWrite(relayPin, LOW);
  
  Serial.println(">>> Waktu Habis: Pintu Terkunci (LED Merah) <<<\n");
}
