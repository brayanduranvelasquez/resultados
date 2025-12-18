"use client"

import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import LoginForm from "@/components/LoginForm"
import { useEffect } from "react"
import { ArrowLeft, Users, Trophy, Settings, BarChart3 } from "lucide-react"

export default function AdminPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="mb-8">
            <h1 className="text-4xl font-black text-white mb-2">
              Panel de <span className="text-orange-400">Administración</span>
            </h1>
            <p className="text-blue-200">Usuario: {user?.username}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-blue-500/20 rounded-lg">
                  <Users className="w-8 h-8 text-blue-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Participantes</h3>
                  <p className="text-sm text-blue-200">Gestionar usuarios</p>
                </div>
              </div>
              <div className="text-3xl font-black text-white">1,234</div>
              <p className="text-sm text-blue-300 mt-2">Total registrados</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-orange-500/20 rounded-lg">
                  <Trophy className="w-8 h-8 text-orange-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Premios</h3>
                  <p className="text-sm text-blue-200">Gestionar premios</p>
                </div>
              </div>
              <div className="text-3xl font-black text-white">142</div>
              <p className="text-sm text-blue-300 mt-2">Premios totales</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-green-500/20 rounded-lg">
                  <BarChart3 className="w-8 h-8 text-green-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Estadísticas</h3>
                  <p className="text-sm text-blue-200">Ver reportes</p>
                </div>
              </div>
              <div className="text-3xl font-black text-white">98%</div>
              <p className="text-sm text-blue-300 mt-2">Tasa de participación</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-purple-500/20 rounded-lg">
                  <Settings className="w-8 h-8 text-purple-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Configuración</h3>
                  <p className="text-sm text-blue-200">Ajustes del sistema</p>
                </div>
              </div>
              <button className="mt-4 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 rounded-lg border border-purple-500/50 transition-all w-full">
                Configurar
              </button>
            </div>
          </div>

          <div className="mt-8 p-6 bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/30 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-2">Acceso Rápido</h3>
            <p className="text-blue-200 mb-4">Ir directamente a la gestión de sorteos</p>
            <button
              onClick={() => router.push('/sorteos')}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg font-bold transition-all transform hover:scale-105"
            >
              Ir a Sorteos
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
