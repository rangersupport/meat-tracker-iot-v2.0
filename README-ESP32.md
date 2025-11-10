# ESP32 Weight Scale Setup Guide

## Hardware Requirements
- ESP32 Development Board
- HX711 Load Cell Amplifier
- Load Cell (appropriate capacity for your needs)
- Power supply (5V USB or external)

## Software Requirements
- Arduino IDE (or PlatformIO)
- Libraries to install:
  - WiFi (built-in)
  - HTTPClient (built-in)
  - ArduinoJson (v6.x)
  - HX711 (optional, for real scale integration)

## Configuration Steps

### 1. Update WiFi Credentials
Edit in `weight-sender.ino`:
\`\`\`cpp
const char* ssid = "YourNetworkName";
const char* password = "YourNetworkPassword";
\`\`\`

### 2. Configure Scale ID
Give your scale a unique identifier:
\`\`\`cpp
const char* scaleId = "CASABLANCA_SCALE_01";
\`\`\`

### 3. Calibrate Your Scale (Important!)
The calibration factor depends on your specific load cell.

To calibrate:
1. Place a known weight on the scale
2. Adjust `CALIBRATION_FACTOR` until reading matches
3. Test with multiple known weights

### 4. Upload to ESP32
1. Select board: "ESP32 Dev Module"
2. Select correct COM port
3. Click Upload
4. Open Serial Monitor (115200 baud)

## Testing

### 1. Test Locally (Before Deploying to Netlify)
Start your Next.js dev server:
\`\`\`bash
npm run dev
\`\`\`

Update ESP32 API URL temporarily:
\`\`\`cpp
const char* apiUrl = "http://YOUR_COMPUTER_IP:3000/api/weight";
\`\`\`

### 2. Test on Netlify
Visit: `https://comercializadoracasablanca.com/api/weight/test`

You should see:
\`\`\`json
{
  "testStatus": "completed",
  "apiResponse": {
    "success": true
  }
}
\`\`\`

### 3. Monitor ESP32 Serial Output
You should see:
\`\`\`
=== ESP32 Weight Scale Starting ===
Connecting to WiFi: YourNetwork
WiFi Connected!
Weight read: 125.5 kg
--- Sending to API ---
Response Code: 200
✓ Weight sent successfully!
\`\`\`

## Troubleshooting

### WiFi Won't Connect
- Check SSID and password
- Ensure 2.4GHz WiFi (ESP32 doesn't support 5GHz)
- Check signal strength

### API Returns 401 Unauthorized
- Verify API key matches on both sides
- Check header is set: `x-api-key`

### API Returns 400 Bad Request
- Check JSON format
- Ensure weight is a valid number

### ESP32 Keeps Rebooting
- Power supply may be insufficient
- Add delays in loop
- Check for memory issues

## Next Steps
1. Get real weight readings working
2. Test data flow to Netlify
3. Integrate FileMaker Pro API
4. Add error handling and retries
5. Implement data buffering for offline scenarios
