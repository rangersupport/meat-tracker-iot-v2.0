/*
 * ESP32 Weight Scale Data Sender
 * Sends weight data to Netlify Next.js API
 * 
 * Hardware: ESP32 + HX711 Load Cell Amplifier
 * Target API: iot.comercializadoracasablanca.com
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";           // Replace with your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";    // Replace with your WiFi password

// API Configuration
const char* apiUrl = "https://iot.comercializadoracasablanca.com/api/weight";
const char* apiKey = "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6";
const char* scaleId = "CASABLANCA_SCALE_01";    // Unique identifier for this scale

// Scale Configuration
const int SCALE_DOUT_PIN = 16;  // HX711 DOUT pin
const int SCALE_SCK_PIN = 17;   // HX711 SCK pin
const float CALIBRATION_FACTOR = 420.0; // Adjust based on your scale calibration

// Timing Configuration
unsigned long lastSendTime = 0;
const unsigned long sendInterval = 5000;  // Send every 5 seconds

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n=== ESP32 Weight Scale Starting ===");
  
  // Initialize WiFi
  connectToWiFi();
  
  // Initialize your scale here
  // initScale();
  
  Serial.println("=== Setup Complete ===\n");
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected. Reconnecting...");
    connectToWiFi();
  }
  
  // Send weight data at intervals
  if (millis() - lastSendTime >= sendInterval) {
    float weight = readWeight();
    
    if (weight > 0) {  // Only send valid weights
      sendWeightToAPI(weight);
    }
    
    lastSendTime = millis();
  }
  
  delay(100);  // Small delay to prevent watchdog issues
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal Strength: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  } else {
    Serial.println("\nWiFi Connection Failed!");
  }
}

float readWeight() {
  // TODO: Replace this with actual scale reading
  // For testing, return a random weight
  float mockWeight = random(50, 200) + (random(0, 100) / 100.0);
  
  Serial.print("Weight read: ");
  Serial.print(mockWeight);
  Serial.println(" kg");
  
  return mockWeight;
  
  /* Example with HX711 library:
  #include "HX711.h"
  HX711 scale;
  scale.begin(SCALE_DOUT_PIN, SCALE_SCK_PIN);
  float weight = scale.get_units(10) / CALIBRATION_FACTOR;
  return weight;
  */
}

void sendWeightToAPI(float weight) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Cannot send - WiFi not connected");
    return;
  }
  
  HTTPClient http;
  http.begin(apiUrl);
  http.setTimeout(10000);  // 10 second timeout
  
  // Set headers
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-api-key", apiKey);
  
  // Create JSON payload
  StaticJsonDocument<256> doc;
  doc["weight"] = weight;
  doc["scaleId"] = scaleId;
  doc["timestamp"] = millis();  // Use RTC timestamp if available
  
  String jsonPayload;
  serializeJson(doc, jsonPayload);
  
  Serial.println("\n--- Sending to API ---");
  Serial.print("URL: ");
  Serial.println(apiUrl);
  Serial.print("Payload: ");
  Serial.println(jsonPayload);
  
  // Send POST request
  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    Serial.print("Response Code: ");
    Serial.println(httpResponseCode);
    
    String response = http.getString();
    Serial.print("Response: ");
    Serial.println(response);
    
    if (httpResponseCode == 200) {
      Serial.println("✓ Weight sent successfully!");
    } else {
      Serial.println("✗ Server returned error");
    }
  } else {
    Serial.print("✗ HTTP Error: ");
    Serial.println(httpResponseCode);
    Serial.println("Check: Network, URL, or API status");
  }
  
  http.end();
  Serial.println("--- Request Complete ---\n");
}
