"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Scale, Clock, Database } from "lucide-react"

interface WeightLog {
  weight: number
  scaleId: string
  timestamp: string
  receivedAt: string
}

export default function IoTMonitor() {
  const [logs, setLogs] = useState<WeightLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchLogs = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/weight")
      const data = await response.json()

      if (data.success) {
        setLogs(data.logs || [])
        setLastUpdate(new Date())
      }
    } catch (error) {
      console.error("[v0] Failed to fetch logs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()

    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchLogs, 5000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white text-balance">Monitor IoT - Báscula ESP32</h1>
            <p className="text-slate-400 mt-1">Datos en tiempo real de la báscula conectada</p>
          </div>
          <Button onClick={fetchLogs} disabled={isLoading} variant="secondary" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Total Registros</CardTitle>
              <Database className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{logs.length}</div>
              <p className="text-xs text-slate-400 mt-1">Últimos 100 registros</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Último Peso</CardTitle>
              <Scale className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{logs[0]?.weight ? `${logs[0].weight} kg` : "-"}</div>
              <p className="text-xs text-slate-400 mt-1">{logs[0]?.scaleId || "Esperando datos..."}</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Última Actualización</CardTitle>
              <Clock className="h-4 w-4 text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {lastUpdate ? formatTime(lastUpdate.toISOString()) : "-"}
              </div>
              <p className="text-xs text-slate-400 mt-1">Auto-refresh cada 5s</p>
            </CardContent>
          </Card>
        </div>

        {/* Logs Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Historial de Pesos Recibidos</CardTitle>
            <CardDescription className="text-slate-400">
              Datos recibidos desde el microcontrolador ESP32
            </CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-12">
                <Scale className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">No hay datos recibidos aún</p>
                <p className="text-slate-500 text-sm mt-2">Esperando transmisión desde la báscula ESP32...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Peso (kg)</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">ID Báscula</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Fecha</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Hora Recibida</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, index) => (
                      <tr key={index} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                        <td className="py-3 px-4">
                          <span className="text-white font-semibold text-lg">{log.weight}</span>
                          <span className="text-slate-400 ml-1">kg</span>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="bg-slate-700 text-slate-300 border-slate-600">
                            {log.scaleId}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{formatDate(log.timestamp)}</td>
                        <td className="py-3 px-4 text-slate-300">{formatTime(log.receivedAt)}</td>
                        <td className="py-3 px-4">
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/50">Recibido</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-sm">Instrucciones de Conexión</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-slate-400">
              <p>
                <strong className="text-slate-300">Endpoint:</strong> POST
                https://comercializadoracasablanca.com/api/weight
              </p>
              <p>
                <strong className="text-slate-300">Header requerido:</strong> x-api-key: [tu-api-key]
              </p>
              <p>
                <strong className="text-slate-300">Formato JSON:</strong> {'{"weight": 125.5, "scaleId": "SCALE_001"}'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
