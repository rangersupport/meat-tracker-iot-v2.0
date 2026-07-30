"use client"

import { useCallback, useEffect, useState } from "react"
import { getSupabaseBrowserClient, SupabaseConfigError } from "@/lib/supabase"

/** Column that links a weight row to a product; null means not assigned yet. */
const ASSIGNMENT_FK = "product_id"

function formatDate(iso) {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function formatTime(iso) {
  if (!iso) return "—"
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function rowWeightKg(row) {
  const v = row.weight_kg ?? row.weight
  const n = typeof v === "string" ? Number.parseFloat(v) : Number(v)
  return Number.isFinite(n) ? n : null
}

function rowReceivedAt(row) {
  return row.received_at ?? row.device_timestamp ?? row.created_at ?? null
}

/**
 * Last 10 weight readings not linked to a batch, with Supabase Realtime refresh.
 * Requires: RLS policies that allow SELECT on `weight_transactions`, and Realtime
 * enabled for that table (Supabase → Database → Publications / table replica identity).
 */
export default function WeightReception() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [live, setLive] = useState(false)

  const fetchUnassigned = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient()
      const q = supabase
        .from("weight_transactions")
        .select("*")
        .is(ASSIGNMENT_FK, null)
        .order("processed_at", { ascending: false })
        .limit(10)

      const { data, error: qErr } = await q

      if (qErr) {
        setError(qErr.message)
        setRows([])
        return
      }

      setError(null)
      setRows(Array.isArray(data) ? data : [])
    } catch (e) {
      const msg = e instanceof SupabaseConfigError ? e.message : e instanceof Error ? e.message : String(e)
      setError(msg)
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const supabase = getSupabaseBrowserClient()

    fetchUnassigned()

    const channel = supabase
      .channel("weight_reception_unassigned")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "weight_transactions" },
        () => {
          if (!cancelled) void fetchUnassigned()
        },
      )
      .subscribe((status) => {
        if (cancelled) return
        setLive(status === "SUBSCRIBED")
      })

    return () => {
      cancelled = true
      void supabase.removeChannel(channel)
    }
  }, [fetchUnassigned])

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">Recepción — sin asignar</h2>
          <p className="text-sm text-slate-400">Últimos 10 pesos sin lote ({ASSIGNMENT_FK} nulo)</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={
              live
                ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/30"
                : "inline-flex items-center gap-1.5 rounded-full bg-slate-600/40 px-2.5 py-1 text-xs font-medium text-slate-400 ring-1 ring-slate-500/30"
            }
          >
            <span className={live ? "h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" : "h-1.5 w-1.5 rounded-full bg-slate-500"} />
            {live ? "Tiempo real" : "Conectando…"}
          </span>
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              void fetchUnassigned()
            }}
            className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-slate-600"
          >
            Actualizar
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-slate-700/80">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-900/50">
              <th className="px-4 py-3 font-medium text-slate-300">Fecha</th>
              <th className="px-4 py-3 font-medium text-slate-300">Hora</th>
              <th className="px-4 py-3 font-medium text-slate-300">Peso (kg)</th>
              <th className="px-4 py-3 font-medium text-slate-300">Báscula</th>
              <th className="px-4 py-3 font-medium text-slate-300">Tipo</th>
              <th className="px-4 py-3 font-medium text-slate-300">ID</th>
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  Cargando…
                </td>
              </tr>
            ) : null}
            {!loading && rows.length === 0 && !error ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No hay pesos sin asignar.
                </td>
              </tr>
            ) : null}
            {rows.map((row) => {
              const at = rowReceivedAt(row)
              const w = rowWeightKg(row)
              return (
                <tr key={row.id} className="border-b border-slate-700/60 transition hover:bg-slate-700/25">
                  <td className="px-4 py-3 text-slate-300">{formatDate(at)}</td>
                  <td className="px-4 py-3 text-slate-300">{formatTime(at)}</td>
                  <td className="px-4 py-3 font-semibold text-white">{w != null ? w : "—"}</td>
                  <td className="px-4 py-3 text-slate-300">{row.scale_id ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-700/80 px-2 py-0.5 text-xs font-medium text-slate-200">
                      {row.transaction_type ?? row.type ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{row.id ?? "—"}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
