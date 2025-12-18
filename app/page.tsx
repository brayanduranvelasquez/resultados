"use client"

import { useAuth } from '@/contexts/AuthContext'
import LoginForm from '@/components/LoginForm'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Trophy } from "lucide-react"

export default function Page() {
  const { isAuthenticated, logout, user } = useAuth()
  const router = useRouter()

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-blue-800 to-blue-950">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-black text-white mb-2">
                ADMINISTRADOR
              </h1>
              <p className="text-blue-200">Bienvenido, {user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg border border-red-500/50 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
              <div className="text-6xl mb-4">🎟️</div>
              <h2 className="text-2xl font-bold text-white mb-2">Sorteos</h2>
              <p className="text-blue-200 mb-4">Mostrar las rondas de los sorteos</p>
              <Button 
                onClick={() => router.push('/sorteos')} 
                className="w-full bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                Ver Sorteos
              </Button>
            </div>

            <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
              <div className="text-6xl mb-4">🏆</div>
              <h2 className="text-2xl font-bold text-white mb-2">Grandes Ganadores</h2>
              <p className="text-blue-200 mb-4">Descubre a los afortunados ganadores</p>
              <Button 
                onClick={() => router.push('/grandes-ganadores')} 
                className="w-full bg-linear-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700"
              >
                <Trophy className="w-5 h-5 mr-2" />
                Ver Ganadores
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
