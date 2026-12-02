#include <WiFi.h>

// Simulasi ESP32 untuk demonstrasi sensor air dan alarm di Wokwi.
// Benchmarking dan tc netem dijalankan lewat Docker pada proyek VS Code.
const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const int SIREN_PIN = 2;
const float ALARM_LEVEL_CM = 150.0;

float readWaterLevelCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(3);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  if (duration == 0) return -1;
  return 250.0 - (duration * 0.0343 / 2.0);
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(SIREN_PIN, OUTPUT);
  digitalWrite(SIREN_PIN, LOW);
  WiFi.mode(WIFI_STA);
  WiFi.begin("Wokwi-GUEST", "", 6);
  Serial.println("Lab 5 - simulasi node sensor air");
}

void loop() {
  float waterCm = readWaterLevelCm();
  if (waterCm >= 0) {
    bool alarm = waterCm >= ALARM_LEVEL_CM;
    digitalWrite(SIREN_PIN, alarm ? HIGH : LOW);
    Serial.printf("{\"water_cm\":%.1f,\"alarm\":\"%s\"}\n",
                  waterCm, alarm ? "ON" : "OFF");
  } else {
    Serial.println("{\"error\":\"ultrasonic timeout\"}");
  }
  delay(1000);
}
