"use client"

import { useAuth } from '@/contexts/AuthContext'
import LoginForm from '@/components/LoginForm'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'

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
                RI<span className="text-orange-400">FÁCIL</span> 2025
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
            <button
              onClick={() => router.push('/sorteos')}
              className="group relative overflow-hidden bg-linear-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl p-8 shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <div className="relative z-10">
                <div className="text-6xl mb-4">🎲</div>
                <h2 className="text-2xl font-bold mb-2">Sorteos</h2>
                <p className="text-orange-100">Gestionar sorteos en vivo</p>
              </div>
              <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300"></div>
            </button>

            <button
              onClick={() => router.push('/admin')}
              className="group relative overflow-hidden bg-linear-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl p-8 shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <div className="relative z-10">
                <div className="text-6xl mb-4">⚙️</div>
                <h2 className="text-2xl font-bold mb-2">Administración</h2>
                <p className="text-blue-100">Panel de administración</p>
              </div>
              <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
