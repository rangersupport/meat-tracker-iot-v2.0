import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Scale, Monitor, ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-600 via-red-700 to-red-900 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <Scale className="h-20 w-20 text-white" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-bold text-white text-balance">MeatTracker CasaBlanca</h1>
          <p className="text-xl text-orange-100 text-balance">Sistema de Inventario Inteligente</p>
          <p className="text-lg text-orange-200/80">Monitor IoT conectado a báscula ESP32</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link href="/iot-monitor">
            <Button size="lg" className="bg-white text-red-700 hover:bg-orange-50 gap-2 text-lg px-8">
              <Monitor className="h-5 w-5" />
              Ver Monitor IoT
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        <div className="pt-8 border-t border-white/20">
          <p className="text-orange-100/70 text-sm">Recibiendo datos en tiempo real desde báscula física</p>
        </div>
      </div>
    </div>
  )
}
