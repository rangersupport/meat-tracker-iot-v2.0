# ESP32 Setup Instructions - MeatTracker IoT

## What You Need

- ESP32 microcontroller board
- Arduino IDE installed on your computer
- USB cable to connect ESP32 to computer
- WiFi network credentials (name and password)
- The weight scale connected to ESP32

## Step-by-Step Setup

### 1. Install Arduino IDE (if not already installed)
Download from: https://www.arduino.cc/en/software

### 2. Install ESP32 Board Support
1. Open Arduino IDE
2. Go to **File → Preferences**
3. Add this URL to "Additional Board Manager URLs":
   \`\`\`
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   \`\`\`
4. Go to **Tools → Board → Boards Manager**
5. Search for "ESP32"
6. Install "ESP32 by Espressif Systems"

### 3. Install Required Libraries
1. Go to **Sketch → Include Library → Manage Libraries**
2. Search and install:
   - **ArduinoJson** (by Benoit Blanchon)
   - **HX711** (if using HX711 load cell amplifier for the scale)

### 4. Open the Code
1. Download the file: `esp32/weight-sender.ino` from the repository
2. Open it in Arduino IDE

### 5. Configure WiFi (REQUIRED)
Find these lines in the code (around line 15-16):

\`\`\`cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
\`\`\`

Replace with your actual WiFi credentials:
\`\`\`cpp
const char* ssid = "MyShopWiFi";           // Your WiFi name
const char* password = "MyPassword123";     // Your WiFi password
\`\`\`

**IMPORTANT**: Everything else is already configured. Do NOT change:
- `apiUrl` (already set to test server)
- `apiKey` (already configured)

### 6. Connect Scale Hardware

If using HX711 load cell amplifier, connect:
- **HX711 DT (Data)** → ESP32 GPIO 16
- **HX711 SCK (Clock)** → ESP32 GPIO 4
- **HX711 VCC** → ESP32 3.3V
- **HX711 GND** → ESP32 GND

### 7. Upload to ESP32

1. Connect ESP32 to computer via USB
2. In Arduino IDE, select:
   - **Tools → Board → ESP32 Dev Module** (or your specific ESP32 board)
   - **Tools → Port → [Select your ESP32's COM port]**
3. Click **Upload** button (arrow icon)
4. Wait for "Done uploading" message

### 8. Test the Connection

1. Open **Tools → Serial Monitor**
2. Set baud rate to **115200**
3. You should see:
   \`\`\`
   Connecting to WiFi...
   WiFi connected!
   IP address: 192.168.x.x
   
   Reading weight: 0.00 kg
   Sending to API...
   Response: {"success":true,"weight":0.00}
   \`\`\`

### 9. Verify Data is Received

Ask your manager to check the dashboard at:
**https://iot.comercializadoracasablanca.com/iot-monitor**

They should see your weight readings appearing in real-time!

## Troubleshooting

### ESP32 won't connect to WiFi
- Double-check WiFi name and password (case-sensitive)
- Make sure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)
- Check if WiFi requires special login/portal

### "Scale not detected" error
- Check HX711 wiring connections
- Verify HX711 has power (3.3V)
- Try swapping DT and SCK pins if still not working

### API returns error
- Contact your manager - this is a server-side issue
- Check Serial Monitor for exact error message

### Scale reads wrong values
- Run calibration (instructions in code comments)
- Adjust the `calibration_factor` value in the code

## Scale Calibration (Optional)

If weight readings are incorrect:

1. Find this line in the code:
   \`\`\`cpp
   scale.set_scale(2280.f);  // Calibration factor
   \`\`\`

2. Place a known weight on scale (e.g., 1 kg)
3. Note the reading in Serial Monitor
4. Calculate new factor: `new_factor = old_factor * (expected_weight / actual_reading)`
5. Update the code with new factor
6. Re-upload to ESP32

## Support

If you encounter issues:
1. Check Serial Monitor for error messages
2. Take a photo of the error
3. Note exactly what step you're on
4. Contact your technical manager with this information

---

**Quick Reference:**
- Production Server: `https://iot.comercializadoracasablanca.com`
- Dashboard: `https://iot.comercializadoracasablanca.com/iot-monitor`
- API Key: Already configured in code (don't change)
- Update Frequency: Every 5 seconds
