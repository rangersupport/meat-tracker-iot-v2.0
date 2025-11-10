import { type NextRequest, NextResponse } from "next/server"

// Expected API key from environment
const ESP32_API_KEY = "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"

// In-memory storage for received weights (will reset on redeploy)
// For production, replace with a database
let weightLogs: Array<{
  weight: number
  scaleId: string
  timestamp: string
  receivedAt: string
}> = []

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the ESP32 request
    const authToken = request.headers.get("x-api-key")

    if (authToken !== ESP32_API_KEY) {
      console.log("[v0] Unauthorized access attempt")
      return NextResponse.json({ error: "Unauthorized", message: "Invalid API key" }, { status: 401 })
    }

    // 2. Parse the weight data from ESP32
    const data = await request.json()
    const { weight, scaleId, timestamp } = data

    // 3. Validate the data
    if (!weight || isNaN(weight)) {
      return NextResponse.json({ error: "Invalid data", message: "Weight must be a valid number" }, { status: 400 })
    }

    const logEntry = {
      weight: Number.parseFloat(weight),
      scaleId: scaleId || "UNKNOWN",
      timestamp: timestamp || new Date().toISOString(),
      receivedAt: new Date().toISOString(),
    }

    weightLogs.unshift(logEntry) // Add to beginning

    // Keep only last 100 entries
    if (weightLogs.length > 100) {
      weightLogs = weightLogs.slice(0, 100)
    }

    // 4. Log the received data
    console.log("[v0] Weight received from ESP32:", logEntry)
    console.log("[v0] Total logs stored:", weightLogs.length)

    // 5. TODO: Send to FileMaker Pro API (to be implemented later)
    // const filemakerResponse = await sendToFileMaker(logEntry);

    // 6. Return success response to ESP32
    return NextResponse.json(
      {
        success: true,
        received: logEntry,
        message: "Weight data received successfully",
        totalLogs: weightLogs.length,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Error processing weight data:", error)
    return NextResponse.json(
      {
        error: "Server error",
        message: "Failed to process weight data",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    count: weightLogs.length,
    logs: weightLogs,
  })
}
