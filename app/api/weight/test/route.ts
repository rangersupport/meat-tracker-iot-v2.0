import { NextResponse } from "next/server"

// Test endpoint to verify the weight API without ESP32
export async function GET() {
  const testData = {
    weight: 125.5,
    scaleId: "TEST_SCALE",
    timestamp: new Date().toISOString(),
  }

  try {
    // Simulate a POST request to the weight endpoint
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/weight`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6",
      },
      body: JSON.stringify(testData),
    })

    const result = await response.json()

    return NextResponse.json({
      testStatus: "completed",
      testData,
      apiResponse: result,
      httpStatus: response.status,
    })
  } catch (error) {
    return NextResponse.json(
      {
        testStatus: "failed",
        error: String(error),
      },
      { status: 500 },
    )
  }
}
