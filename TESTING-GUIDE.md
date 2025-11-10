# MeatTracker IoT Testing Guide

## Test Deployment Information

**Production URL**: https://iot.comercializadoracasablanca.com

## Environment Variables Required

Add these to your Netlify deployment:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_BASE_URL` | `https://iot.comercializadoracasablanca.com` |
| `ESP32_API_KEY` | `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6` |

## Testing URLs

### 1. Test API Endpoint (No ESP32 Required)
\`\`\`
https://iot.comercializadoracasablanca.com/api/weight/test
\`\`\`
**Expected Response**: JSON with success message and mock data

### 2. IoT Monitor Dashboard
\`\`\`
https://iot.comercializadoracasablanca.com/iot-monitor
\`\`\`
**Expected**: Dashboard showing real-time weight data from ESP32

### 3. View Raw Weight Data
\`\`\`
https://iot.comercializadoracasablanca.com/api/weight
\`\`\`
**Expected**: JSON array of all received weight readings

## Testing Flow

### Phase 1: API Testing (No Hardware)
1. Open: `https://iot.comercializadoracasablanca.com/api/weight/test`
2. Verify you see: `{"success":true,"message":"API is working"}`
3. This confirms the API endpoint is live

### Phase 2: Dashboard Testing
1. Open: `https://iot.comercializadoracasablanca.com/iot-monitor`
2. Dashboard should load (may show "No weight data received yet")
3. Page auto-refreshes every 5 seconds

### Phase 3: ESP32 Integration Testing
1. Send `esp32/weight-sender.ino` to field developer
2. Developer updates WiFi credentials (lines 15-16)
3. Developer uploads to ESP32 via Arduino IDE
4. Monitor Arduino Serial Monitor for connection status
5. Open IoT dashboard - should see incoming weights within 5 seconds

### Phase 4: Data Verification
1. Watch Serial Monitor on ESP32 for successful POST responses
2. Refresh IoT Monitor dashboard to see data appear
3. Verify weight values, timestamps, and scale ID are correct

## Troubleshooting

### No Data Appearing in Dashboard?
- Check ESP32 Serial Monitor for HTTP response codes
- Verify API key matches in both Netlify env vars and ESP32 code
- Check WiFi connection on ESP32
- Visit `/api/weight` directly to see if data is being received

### ESP32 Connection Errors?
- Verify WiFi credentials are correct
- Check firewall/network restrictions
- Ensure ESP32 has internet access
- Test with `/api/weight/test` endpoint first

### API Returns 401 Unauthorized?
- API key mismatch between Netlify and ESP32
- Check `ESP32_API_KEY` environment variable in Netlify
- Verify ESP32 code has correct API key

## Next Steps After Successful Testing

1. Document weight calibration values
2. Add multiple scale support (if needed)
3. Integrate FileMaker Pro API
4. Deploy to production domain
5. Add data persistence/database storage

## Support

For issues, check:
- Netlify deployment logs
- ESP32 Serial Monitor output
- Browser developer console on IoT Monitor page
