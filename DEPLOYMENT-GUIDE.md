# MeatTracker - Guía de Despliegue

## Parte 1: Desplegar en Netlify (Tu Responsabilidad)

### Paso 1: Variables de Entorno en Netlify

1. Ve a tu proyecto en Netlify
2. Settings → Environment variables
3. Agrega estas variables:

\`\`\`
NEXT_PUBLIC_BASE_URL = https://comercializadoracasablanca.com
ESP32_API_KEY = a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
\`\`\`

### Paso 2: Desplegar Código

1. Click en el botón de GitHub en v0 (arriba a la derecha)
2. Pushea el código a tu repositorio
3. Netlify detectará automáticamente los cambios
4. Espera 2-3 minutos para que termine el despliegue

### Paso 3: Verificar que Funciona

Visita estas URLs:

1. **Test del API**: https://comercializadoracasablanca.com/api/weight/test
   - Debe mostrar: `{"status": "OK", ...}`

2. **Monitor IoT**: https://comercializadoracasablanca.com/iot-monitor
   - Debe mostrar: Dashboard con "No hay datos recibidos aún"

Si ves esas páginas, ¡el servidor está listo para recibir datos!

---

## Parte 2: Enviar a Desarrollador en Campo

### Archivo a Enviar

Envía SOLO este archivo al desarrollador:
- `esp32/weight-sender.ino`

### Instrucciones para el Desarrollador

**Qué debe hacer:**

1. Abrir `weight-sender.ino` en Arduino IDE
2. Modificar SOLO 2 líneas (líneas 8-9):
   \`\`\`cpp
   const char* ssid = "NOMBRE_DE_SU_WIFI";
   const char* password = "CONTRASEÑA_DE_SU_WIFI";
   \`\`\`
3. Conectar el ESP32 por USB a la computadora
4. Seleccionar placa: Tools → Board → ESP32 Dev Module
5. Seleccionar puerto: Tools → Port → [Puerto del ESP32]
6. Click en "Upload" (flecha →)
7. Abrir Serial Monitor (Ctrl+Shift+M) para ver los logs

**Qué va a ver en el Serial Monitor:**

\`\`\`
=================================
MeatTracker ESP32 - Weight Sender
=================================

Conectando a WiFi: SuWiFi
.....
✓ WiFi conectado!
Dirección IP: 192.168.1.100
API Endpoint: https://comercializadoracasablanca.com/api/weight

Iniciando envío de datos...

─────────────────────────────────
Enviando peso: 125.5 kg
Payload: {"weight":125.5,"scaleId":"SCALE_001"}
✓ Respuesta del servidor (200):
{"success":true,"weight":125.5}
\`\`\`

### Librerías Necesarias en Arduino IDE

El desarrollador debe instalar:
- WiFi (incluida en ESP32)
- HTTPClient (incluida en ESP32)
- ArduinoJson (Tools → Manage Libraries → buscar "ArduinoJson")

---

## Cómo Ver los Datos

### Opción 1: Dashboard Visual (Recomendado)

Abre en tu navegador:
\`\`\`
https://comercializadoracasablanca.com/iot-monitor
\`\`\`

Verás:
- Total de registros recibidos
- Último peso registrado
- Tabla con historial completo
- Auto-actualización cada 5 segundos

### Opción 2: API Directo (Para Desarrolladores)

Consulta los logs en formato JSON:
\`\`\`
https://comercializadoracasablanca.com/api/weight
\`\`\`

Respuesta ejemplo:
\`\`\`json
{
  "success": true,
  "count": 10,
  "logs": [
    {
      "weight": 125.5,
      "scaleId": "SCALE_001",
      "timestamp": "2025-11-07T18:30:00.000Z",
      "receivedAt": "2025-11-07T18:30:01.250Z"
    }
  ]
}
\`\`\`

---

## Solución de Problemas

### Si el ESP32 no envía datos:

1. Verificar WiFi conectado (LED debe estar encendido)
2. Abrir Serial Monitor en Arduino IDE
3. Ver errores en los logs
4. Verificar que el WiFi sea 2.4GHz (ESP32 no soporta 5GHz)

### Si no ves datos en el dashboard:

1. Verificar que el API funciona: `/api/weight/test`
2. Verificar logs del ESP32 en Serial Monitor
3. Verificar que el API Key coincida en ambos lados
4. Revisar errores en la consola del navegador (F12)

---

## Próximos Pasos

Después de verificar que los datos llegan correctamente:

1. Integrar con FileMaker Pro API
2. Agregar base de datos persistente
3. Agregar autenticación de usuarios
4. Crear más dashboards de análisis
