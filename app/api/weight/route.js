import { NextResponse } from "next/server"
import { createSupabaseForWeightApi, SupabaseConfigError } from "@/lib/supabase"

/** CORS — ESP32 / browsers may send Origin; allow configured origin or any. */
const CORS_ORIGIN = process.env.ESP32_CORS_ORIGIN?.trim() || "*"

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": CORS_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    "Access-Control-Max-Age": "86400",
    ...extra,
  }
}

function jsonWithCors(body, init = {}) {
  const headers = new Headers(init.headers)
  Object.entries(corsHeaders()).forEach(([k, v]) => headers.set(k, v))
  return NextResponse.json(body, { ...init, headers })
}

/**
 * Preflight for cross-origin POST from firmware or tools.
 */
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() })
}

/**
 * Recent weight rows for the monitor UI (maps DB columns to existing client shape).
 */
export async function GET() {
  try {
    const supabase = createSupabaseForWeightApi()
    const { data: rows, error } = await supabase
      .from("weight_transactions")
      .select("*")
      .order("received_at", { ascending: false })
      .limit(100)

    if (error) {
      console.error("[api/weight] GET supabase:", error.message)
      return jsonWithCors(
        { success: false, error: "Database error", message: error.message },
        { status: 500 },
      )
    }

    const logs = (rows || []).map((row) => ({
      weight: Number(row.weight_kg ?? row.weight ?? 0),
      scaleId: row.scale_id ?? "UNKNOWN",
      timestamp: row.device_timestamp ?? row.received_at ?? new Date().toISOString(),
      receivedAt: row.received_at ?? new Date().toISOString(),
      type: row.type ?? null,
      transactionId: row.id,
    }))

    return jsonWithCors({ success: true, count: logs.length, logs })
  } catch (err) {
    if (err instanceof SupabaseConfigError) {
      return jsonWithCors(
        { success: false, error: "Configuration", message: err.message },
        { status: 503 },
      )
    }
    console.error("[api/weight] GET:", err)
    return jsonWithCors(
      { success: false, error: "Server error", message: "Failed to load weights" },
      { status: 500 },
    )
  }
}

/**
 * ESP32 webhook: insert into weight_transactions, return transaction_id.
 * Body: { "weight": number, "scaleId": string, "type": "IN" | ... }
 */
export async function POST(request) {
  try {
    const apiKey = process.env.ESP32_API_KEY?.trim()
    if (apiKey) {
      const token = request.headers.get("x-api-key")
      if (token !== apiKey) {
        return jsonWithCors(
          { success: false, error: "Unauthorized", message: "Invalid or missing x-api-key" },
          { status: 401 },
        )
      }
    }

    let body
    try {
      body = await request.json()
    } catch {
      return jsonWithCors(
        { success: false, error: "Invalid JSON", message: "Request body must be JSON" },
        { status: 400 },
      )
    }

    const { weight, scaleId, type } = body
    const w = typeof weight === "string" ? Number.parseFloat(weight) : Number(weight)

    if (!Number.isFinite(w) || w <= 0) {
      return jsonWithCors(
        { success: false, error: "Invalid data", message: "weight must be a positive number" },
        { status: 400 },
      )
    }

    const scale = scaleId != null && String(scaleId).trim() !== "" ? String(scaleId).trim() : "UNKNOWN"
    const movementType = type != null && String(type).trim() !== "" ? String(type).trim().toUpperCase() : "IN"

    const supabase = createSupabaseForWeightApi()

    const insertRow = {
      weight_kg: w,
      scale_id: scale,
      type: movementType,
      received_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from("weight_transactions")
      .insert(insertRow)
      .select("id")
      .single()

    if (error) {
      console.error("[api/weight] POST insert:", error.message)
      return jsonWithCors(
        {
          success: false,
          error: "Database error",
          message: error.message,
          hint: "Table weight_transactions should include weight_kg, scale_id, type, received_at (adjust names to match your Supabase schema).",
        },
        { status: 500 },
      )
    }

    const transactionId = data?.id
    if (transactionId == null) {
      return jsonWithCors(
        { success: false, error: "Database error", message: "Insert did not return id" },
        { status: 500 },
      )
    }

    return jsonWithCors({
      success: true,
      transaction_id: transactionId,
      message: "Weight recorded",
    })
  } catch (err) {
    if (err instanceof SupabaseConfigError) {
      return jsonWithCors(
        { success: false, error: "Configuration", message: err.message },
        { status: 503 },
      )
    }
    console.error("[api/weight] POST:", err)
    return jsonWithCors(
      { success: false, error: "Server error", message: "Failed to process weight data" },
      { status: 500 },
    )
  }
}
