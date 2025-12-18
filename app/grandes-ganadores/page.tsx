"use client"

import { useState, useEffect } from 'react'
import { apiRequest } from '@/lib/api'

interface Winner {
  id: number
  code: string
  first_name: string
  last_name: string
  dni: string
  name: string
  createdAt: string
  updatedAt: string
}

export default function GrandesGanadores() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let isMounted = true
    let retryCount = 0
    const maxRetries = 3
    const retryDelay = 3000 // 3 seconds

    const fetchWinners = async () => {
      try {
        const response = await apiRequest('/winners/earners')
        if (isMounted) {
          setWinners(Array.isArray(response?.data) ? response.data : [])
          setError(null)
          retryCount = 0 // Reset retry counter on success
        }
      } catch (error) {
        console.error('Error fetching winners:', error)
        if (retryCount < maxRetries) {
          retryCount++
          console.log(`Retry attempt ${retryCount} in ${retryDelay}ms...`)
          await new Promise(resolve => setTimeout(resolve, retryDelay))
          if (isMounted) fetchWinners()
        } else {
          setError(new Error('No se pudieron cargar los ganadores. Intente recargar la página.'))
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    // Initial fetch
    fetchWinners()

    // Set up polling - fetch every 5 seconds
    const intervalId = setInterval(() => {
      if (!isLoading) { // Only fetch if not already loading
        fetchWinners()
      }
    }, 5000) // Increased to 5 seconds to reduce server load

    // Clean up
    return () => {
      isMounted = false
      clearInterval(intervalId)
    }
  }, [isLoading])

  if (isLoading && winners.length === 0) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-900 via-blue-800 to-blue-950 flex items-center justify-center p-4">
        <div className="text-center max-w-2xl">
          <div className="relative w-32 h-32 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full bg-linear-to-br from-blue-400 to-blue-600 opacity-20 animate-ping"></div>
            <div className="absolute inset-2 rounded-full bg-linear-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <svg className="w-16 h-16 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-linear-to-br from-blue-300 to-blue-100 mb-4">Cargando Sorteo</h1>
          <p className="text-blue-200 text-lg mb-6">Estamos preparando la lista de ganadores...</p>
          <div className="w-full bg-blue-900 rounded-full h-2.5">
            <div className="bg-linear-to-br from-blue-400 to-blue-600 h-2.5 rounded-full animate-pulse" style={{ width: '75%' }}></div>
          </div>
        </div>
      </div>
    )
  }

  if (!isLoading && winners.length === 0) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-900 via-blue-800 to-blue-950 flex items-center justify-center p-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative inline-block mb-8">
            <div className="absolute -inset-4 bg-linear-to-r from-blue-400 to-blue-600 rounded-full opacity-70 blur-xl"></div>
            <div className="relative bg-linear-to-br from-blue-700 to-blue-900 p-8 rounded-2xl shadow-2xl border border-opacity-20 border-blue-300">
              <div className="text-8xl mb-6 animate-bounce">🎉</div>
              <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-br from-blue-200 to-white mb-6">
                ¡Sorteo en Progreso!
              </h1>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Estamos emocionados de anunciar que el sorteo está en marcha. ¡Mantente atento porque pronto revelaremos a los afortunados ganadores!
              </p>
              <div className="flex justify-center space-x-4">
                <div className="px-6 py-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-full text-white font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  🔔 Activar notificaciones
                </div>
              </div>
            </div>
            <div className="mt-8">
              <p className="text-blue-300 text-sm flex items-center justify-center">
                <svg className="w-5 h-5 mr-2 animate-pulse" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                Próximamente anunciaremos a los ganadores
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-blue-800 to-blue-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">GRANDES GANADORES</h1>
          <p className="text-xl text-blue-200">¡Felicidades a todos nuestros ganadores!</p>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden border border-white/10">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                  Ganador
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                  Cédula
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                  Premio
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                  Código
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-white/5">
              {winners.map((winner) => {
                
                return (
                  <tr key={winner.id} className="hover:bg-white/10 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-white">
                            {winner.first_name} {winner.last_name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-blue-200">{winner.dni}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-white font-medium">{winner.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-500/20 text-blue-200">
                        {winner.code}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
