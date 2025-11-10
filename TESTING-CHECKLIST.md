# Testing Checklist - MeatTracker IoT

## For Project Manager (You)

### Before Developer Starts

- [x] Netlify deployment complete at `meattrackeriot.netlify.app`
- [x] Environment variables configured:
  - [x] `ESP32_API_KEY` 
  - [x] `NEXT_PUBLIC_BASE_URL`
- [x] Test endpoint works: https://meattrackeriot.netlify.app/api/weight/test
- [ ] IoT Monitor dashboard loads: https://meattrackeriot.netlify.app/iot-monitor

### What to Send to Developer

Send these files:
1. `esp32/weight-sender.ino` - The Arduino code
2. `FOR-IOT-DEVELOPER.md` - Setup instructions

Tell them to:
1. Only change WiFi name and password
2. Upload to ESP32
3. Confirm they see data sending in Serial Monitor

### Testing Steps

1. **Test API Endpoint**
   - Open: https://meattrackeriot.netlify.app/api/weight/test
   - Should see: `{"message":"Weight API is working!","timestamp":"..."}`

2. **Monitor Dashboard**
   - Open: https://meattrackeriot.netlify.app/iot-monitor
   - Leave it open while developer tests

3. **First Weight Received**
   - Dashboard should show new weight entry
   - Note the timestamp and value
   - Verify it matches what developer sees on Serial Monitor

4. **Continuous Data Flow**
   - Weights should appear every 5 seconds
   - Dashboard auto-refreshes
   - Check for any error messages

### Success Criteria

- [ ] ESP32 connects to WiFi
- [ ] Scale reads weight correctly
- [ ] Weight data appears in dashboard
- [ ] Data updates every 5 seconds
- [ ] No error messages in dashboard
- [ ] Developer can see success messages in Serial Monitor

### Common Issues & Solutions

**Dashboard shows "No weight data received yet"**
- ESP32 not connected to WiFi
- Wrong API URL in ESP32 code
- Check Netlify function logs

**Dashboard shows old data only**
- ESP32 lost WiFi connection
- ESP32 powered off
- Check Serial Monitor on ESP32

**Weights are incorrect**
- Scale needs calibration
- See calibration instructions in developer guide

## For IoT Developer

### Quick Start Checklist

- [ ] Arduino IDE installed
- [ ] ESP32 board support installed
- [ ] ArduinoJson library installed
- [ ] HX711 library installed (if using load cell)
- [ ] ESP32 connected to computer
- [ ] Scale connected to ESP32
- [ ] WiFi credentials ready

### Upload Checklist

- [ ] Opened `weight-sender.ino` in Arduino IDE
- [ ] Changed WiFi SSID (line 15)
- [ ] Changed WiFi password (line 16)
- [ ] Left everything else unchanged
- [ ] Selected correct board (ESP32 Dev Module)
- [ ] Selected correct COM port
- [ ] Uploaded successfully

### Testing Checklist

- [ ] Serial Monitor open at 115200 baud
- [ ] ESP32 connects to WiFi (shows IP address)
- [ ] Scale detected and initialized
- [ ] Weight readings appear (every 5 seconds)
- [ ] API responses show success
- [ ] Manager confirms data appears in dashboard

### If Something Goes Wrong

1. Take a photo of Serial Monitor showing error
2. Note the last successful step
3. Don't change anything else in the code
4. Contact your manager with:
   - Photo of error
   - What step you're on
   - ESP32 board model
   - WiFi network type

---

**Ready to Start Testing!**

Manager: Send `FOR-IOT-DEVELOPER.md` and `esp32/weight-sender.ino` to your developer.

Developer: Follow the step-by-step instructions in `FOR-IOT-DEVELOPER.md`.
