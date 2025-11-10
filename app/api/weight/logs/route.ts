import { NextResponse } from "next/server"

// This endpoint will show recent weight submissions
// (In production, you'd use a database. For now, this is a placeholder)

const recentWeights: Array<{
  weight: number
  scaleId: string
  timestamp: string
  receivedAt: string
}> = []

export async function GET() {
  return NextResponse.json({
    message: "Weight logs endpoint",
    note: "This will show logged weights once database is connected",
    recentSubmissions: recentWeights.length,
    logs: recentWeights.slice(-10), // Last 10 entries
  })
}
