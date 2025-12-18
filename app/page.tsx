"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Maximize2, Minimize2, Loader2 } from "lucide-react"
import ReelStage from "@/components/reel-stage"
import TicketModal from "@/components/ticket-modal"
import ConfettiCanvas from "@/components/confetti-canvas"

const REEL_COUNT = 8
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

interface Award {
  id: string
  raffle_id: string
  product_service_category_id: number
  name: string
  description: string
  image_url: string
  value: number
  createdAt: string
  updatedAt: string
}

interface Winner {
  id: number
  award_id: string
  code: string
  first_name: string
  last_name: string
  dni: string
  position: number
  drawn: boolean
  createdAt: string
  updatedAt: string
  award: Award
}

interface LotteryItem {
  id: number
  code: string
  prize: string
  cedula: string
  fullname: string
  revealed: boolean
  round: number
}

export default function RifacilPage() {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [lotteryData, setLotteryData] = useState<LotteryItem[]>([])
  const [currentTab, setCurrentTab] = useState("live")
  const [currentSubView, setCurrentSubView] = useState("tickets")
  const [winners, setWinners] = useState<{ [key: number]: Winner[] }>({ 1: [], 2: [], 3: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tickets, setTickets] = useState<{ [key: number]: string[] }>({ 1: [], 2: [], 3: [] })
  const [allTicketsData, setAllTicketsData] = useState<{ [key: number]: Winner[] }>({ 1: [], 2: [], 3: [] })

  const [round1State, setRound1State] = useState({
    isSpinning: false,
    statusText: "Preparado para comenzar",
    showTicket: false,
    winningCode: "------",
    currentTicketIndex: 0,
    tickets: [] as string[],
  })

  const [round2State, setRound2State] = useState({
    isSpinning: false,
    statusText: "Preparado para comenzar",
    showTicket: false,
    winningCode: "------",
    currentTicketIndex: 0,
    tickets: [] as string[],
  })

  const [round3State, setRound3State] = useState({
    isSpinning: false,
    statusText: "Preparado para comenzar",
    showTicket: false,
    winningCode: "------",
    currentTicketIndex: 0,
    tickets: [] as string[],
  })

  const confettiRef = useRef<{ fire: () => void } | null>(null)
  const reelStageRef = useRef<{ spin: (code: string) => void } | null>(null)

  const fetchWinners = useCallback(async (round: number) => {
    try {
      const response = await fetch(`https://h01pbf9c-3333.use2.devtunnels.ms/winners/giveaways/${round}`)
      if (!response.ok) {
        throw new Error(`Error fetching round ${round} winners`)
      }
      const result = await response.json()
      if (result.message === "Sorteo obtenido" && result.data && result.data.length > 0) {
        // Filter only drawn winners
        const drawnWinners = result.data.filter((winner: Winner) => winner.drawn === true)
        // Sort winners by position
        const sortedWinners = [...drawnWinners].sort((a: Winner, b: Winner) => a.position - b.position)
        
        setWinners(prev => ({
          ...prev,
          [round]: sortedWinners
        }))
        
        // Update lottery data with winners
        setLotteryData(prevData => {
          const newData = [...prevData]
          sortedWinners.forEach((winner: Winner) => {
            // Find the winner by position in the current round
            const winnerIndex = newData.findIndex(
              item => item.round === round && 
              item.id === winner.position // Match by position in the round
            )
            
            if (winnerIndex !== -1) {
              newData[winnerIndex] = {
                ...newData[winnerIndex],
                code: winner.code, // Use the code from the API
                revealed: true,
                prize: winner.award.name,
                fullname: `${winner.first_name} ${winner.last_name}`.toUpperCase(),
                cedula: winner.dni
              }
            }
          })
          return newData
        })
      }
    } catch (err) {
      setError(`Error al cargar los ganadores de la ronda ${round}: ${err instanceof Error ? err.message : String(err)}`)
      console.error(`Error fetching round ${round} winners:`, err)
    }
  }, [])

  const fetchTickets = useCallback(async () => {
    try {
      setIsLoading(true);
      // Fetch all tickets for each round
      const [round1Response, round2Response, round3Response] = await Promise.all([
        fetch('https://h01pbf9c-3333.use2.devtunnels.ms/winners/giveaways/1'),
        fetch('https://h01pbf9c-3333.use2.devtunnels.ms/winners/giveaways/2'),
        fetch('https://h01pbf9c-3333.use2.devtunnels.ms/winners/giveaways/3')
      ]);

      const [round1Data, round2Data, round3Data] = await Promise.all([
        round1Response.json(),
        round2Response.json(),
        round3Response.json()
      ]);

      // Store ALL tickets data (including non-drawn) for spinning
      setAllTicketsData({
        1: round1Data.data || [],
        2: round2Data.data || [],
        3: round3Data.data || []
      });

      const processRoundDataForDisplay = (data: any, round: number) => {
        if (!data.data || !Array.isArray(data.data)) return [];
        
        // Filter only drawn winners for DISPLAY
        const drawnWinners = data.data.filter((winner: any) => winner.drawn === true);
        
        return drawnWinners.map((winner: any, index: number) => ({
          id: (round - 1) * 100 + index + 1,
          code: winner.code || '--------',
          prize: winner.award?.name || `Premio ${index + 1} - Ronda ${round}`,
          cedula: winner.dni || 'N/A',
          fullname: winner.first_name && winner.last_name 
            ? `${winner.first_name} ${winner.last_name}`.toUpperCase() 
            : 'GANADOR POR ANUNCIAR',
          revealed: true,
          round: round
        }));
      };

      const round1Items = processRoundDataForDisplay(round1Data, 1);
      const round2Items = processRoundDataForDisplay(round2Data, 2);
      const round3Items = processRoundDataForDisplay(round3Data, 3);

      const allItems = [...round1Items, ...round2Items, ...round3Items];
      setLotteryData(allItems);

      // Get ALL codes (not just drawn) for spinning
      const getAllCodes = (data: any) => {
        if (!data.data || !Array.isArray(data.data)) return [];
        return data.data.map((winner: any) => winner.code);
      };

      const allRound1Codes = getAllCodes(round1Data);
      const allRound2Codes = getAllCodes(round2Data);
      const allRound3Codes = getAllCodes(round3Data);

      // Set up tickets for each round (ALL tickets for spinning)
      setTickets({
        1: allRound1Codes,
        2: allRound2Codes,
        3: allRound3Codes
      });

      // Calculate current ticket index based on how many are already drawn
      const round1DrawnCount = round1Data.data?.filter((w: any) => w.drawn === true).length || 0;
      const round2DrawnCount = round2Data.data?.filter((w: any) => w.drawn === true).length || 0;
      const round3DrawnCount = round3Data.data?.filter((w: any) => w.drawn === true).length || 0;

      // Initialize round states with ALL ticket counts and correct index
      setRound1State(prev => ({
        ...prev,
        tickets: allRound1Codes,
        currentTicketIndex: round1DrawnCount,
        statusText: `Listo con ${allRound1Codes.length} tickets`
      }));

      setRound2State(prev => ({
        ...prev,
        tickets: allRound2Codes,
        currentTicketIndex: round2DrawnCount,
        statusText: `Listo con ${allRound2Codes.length} tickets`
      }));

      setRound3State(prev => ({
        ...prev,
        tickets: allRound3Codes,
        currentTicketIndex: round3DrawnCount,
        statusText: `Listo con ${allRound3Codes.length} tickets`
      }));

      // Update winners state with only drawn winners
      setWinners({
        1: round1Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) || [],
        2: round2Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) || [],
        3: round3Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) || []
      });
      
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError(`Error al cargar los tickets: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [])

  useEffect(() => {
    // Only poll when viewing tickets or winners tabs (not live view)
    if (currentSubView === 'tickets' || currentSubView === 'winners') {
      const pollInterval = setInterval(() => {
        fetchTickets();
      }, 5000); // Poll every 5 seconds instead of 1
      
      return () => clearInterval(pollInterval);
    }
  }, [currentSubView, fetchTickets])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true))
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false))
      }
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  const markTicketAsDrawn = async (winnerId: number) => {
    try {
      const url = `https://h01pbf9c-3333.use2.devtunnels.ms/winners/drawn/${winnerId}`;
      console.log('🚀 Making POST request to:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Error marking ticket ${winnerId} as drawn. Status: ${response.status}, Error:`, errorText);
      } else {
        const result = await response.json();
        console.log('✅ Success response:', result);
      }
    } catch (err) {
      console.error(`❌ Exception posting to /winners/drawn/${winnerId}:`, err);
      throw err;
    }
  };

  const handleSpin = async (round: number) => {
    let state, setState, totalPrizes

    if (round === 1) {
      state = round1State
      setState = setRound1State
      totalPrizes = state.tickets.length
    } else if (round === 2) {
      state = round2State
      setState = setRound2State
      totalPrizes = state.tickets.length
    } else {
      state = round3State
      setState = setRound3State
      totalPrizes = state.tickets.length
    }

    // Verificar si ya se alcanzó el límite de premios o no hay tickets
    if (state.isSpinning || state.tickets.length === 0 || state.currentTicketIndex >= totalPrizes) {
      return
    }

    const targetCode = state.tickets[state.currentTicketIndex]
    const isLastPrize = state.currentTicketIndex === totalPrizes - 1
    
    console.log('=== HANDLE SPIN DEBUG ===');
    console.log('Round:', round);
    console.log('Current ticket index:', state.currentTicketIndex);
    console.log('Target code:', targetCode);
    console.log('All tickets data for round:', allTicketsData[round]);
    
    // Actualizar el estado para mostrar el mensaje de búsqueda
    setState(prev => ({ ...prev, isSpinning: true, statusText: isLastPrize ? "ÚLTIMO PREMIO!" : "BUSCANDO GANADOR..." }))

    // Pequeño retraso para asegurar que el estado se actualizó
    await new Promise(resolve => setTimeout(resolve, 50))

    // Iniciar animación de rodillos
    if (reelStageRef.current) {
      reelStageRef.current.spin(targetCode)
    }

    // Después de 3 segundos, mostrar resultado
    setTimeout(async () => {
      setState((prev) => ({ 
        ...prev, 
        isSpinning: false, 
        statusText: isLastPrize ? "¡ÚLTIMO GANADOR!" : "¡CÓDIGO ENCONTRADO!" 
      }))

      if (confettiRef.current) {
        confettiRef.current.fire()
      }

      // Find the winner ID from ALL tickets data (not just drawn)
      const allRoundTickets = allTicketsData[round] || [];
      console.log('=== POST DEBUG ===');
      console.log('All round tickets:', allRoundTickets);
      console.log('Looking for code:', targetCode);
      
      const winnerData = allRoundTickets.find((w: Winner) => w.code === targetCode);
      console.log('Winner data found:', winnerData);
      
      if (winnerData && winnerData.id) {
        console.log('✅ Calling markTicketAsDrawn with ID:', winnerData.id);
        try {
          await markTicketAsDrawn(winnerData.id);
          console.log('✅ POST completed successfully');
        } catch (error) {
          console.error('❌ Error in markTicketAsDrawn:', error);
        }
        
        // Wait a bit for backend to update
        await new Promise(resolve => setTimeout(resolve, 500));
      } else {
        console.error('❌ No winner data found for code:', targetCode);
        console.error('Available codes in allRoundTickets:', allRoundTickets.map((w: Winner) => w.code));
      }

      setTimeout(async () => {
        // Solo incrementar el índice si no es el último premio
        const newIndex = isLastPrize ? state.currentTicketIndex : state.currentTicketIndex + 1
        
        setState((prev) => ({
          ...prev,
          winningCode: targetCode,
          showTicket: true,
          currentTicketIndex: newIndex,
        }))

        setLotteryData((prevData) =>
          prevData.map((item) =>
            item.code === targetCode && item.round === round ? { ...item, revealed: true } : item,
          ),
        )
        
        // Refresh data after marking as drawn
        await fetchTickets();
      }, 200)
    }, 3000)
  }

  const switchTab = (tab: string, subView = "tickets") => {
    setCurrentTab(tab)
    setCurrentSubView(subView)
  }

  const getRoundData = (round: number, view: string) => {
    const roundData = lotteryData.filter((item) => item.round === round);
    
    if (view === "tickets") {
      return roundData;
    } else {
      // For winners view, show revealed tickets or tickets that have been drawn
      return roundData.filter(item => item.revealed);
    }
  }

  const renderTable = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
          <span className="ml-2 text-lg">Cargando ganadores...</span>
        </div>
      )
    }

    if (error) {
      return (
        <div className="p-4 text-center text-red-500">
          {error}
        </div>
      )
    }

    let data: LotteryItem[] = []
    let title = ""
    let subtitle = ""
    let roundWinners: Winner[] = []

    if (currentTab === "r1") {
      data = getRoundData(1, currentSubView)
      roundWinners = winners[1] || []
      title = "Ronda 1"
      subtitle = currentSubView === "tickets" ? "Lista de Tickets" : "Ganadores"
    } else if (currentTab === "r2") {
      data = getRoundData(2, currentSubView)
      roundWinners = winners[2] || []
      title = "Ronda 2"
      subtitle = currentSubView === "tickets" ? "Lista de Tickets" : "Ganadores"
    } else if (currentTab === "r3") {
      data = getRoundData(3, currentSubView)
      roundWinners = winners[3] || []
      title = "Ronda 3"
      subtitle = currentSubView === "tickets" ? "Lista de Tickets" : "Ganadores"
    }

    return (
      <section className="section-container active-section a">
        <div className="table-header">
          <div>
            <h2 className="table-title">{title}</h2>
            <div className="table-subtitle">{subtitle}</div>
          </div>
          <div className="text-right text-sm text-gray-400">
            Total Ítems: <span className="text-white font-bold">{data.length}</span>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                <th className="col-code">CÓDIGO</th>
                <th className="col-prize">PREMIO</th>
                {currentSubView === "winners" && (
                  <>
                    <th>C.I.</th>
                    <th>NOMBRE</th>
                    <th>POSICIÓN</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {currentSubView === "winners" ? (
                roundWinners.length > 0 ? (
                  roundWinners.map((winner) => (
                    <tr key={winner.id} className="row-revealed">
                      <td className="col-index">{winner.id}</td>
                      <td className="col-code">{winner.code}</td>
                      <td className="col-prize">{winner.award.name}</td>
                      <td>{winner.dni}</td>
                      <td>{`${winner.first_name} ${winner.last_name}`}</td>
                      <td className="font-bold">{winner.position}°</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-gray-400">
                      No hay ganadores registrados aún
                    </td>
                  </tr>
                )
              ) : (
                data.map((item) => (
                  <tr key={item.id} className={item.revealed ? "row-revealed" : "row-pending"}>
                    <td className="col-index">{item.id}</td>
                    <td className="col-code">{item.code}</td>
                    <td className="col-prize">{item.prize}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  const renderLiveView = (round: number) => {
    let state, totalPrizes, roundName
    if (round === 1) {
      state = round1State
      totalPrizes = 50
      roundName = 'PRIMERA RONDA'
    } else if (round === 2) {
      state = round2State
      totalPrizes = 50
      roundName = 'SEGUNDA RONDA'
    } else {
      state = round3State
      totalPrizes = 42
      roundName = 'TERCERA RONDA'
    }

    const currentPrize = state.currentTicketIndex + 1
    const isRaffleComplete = currentPrize > totalPrizes
    const prizeText = isRaffleComplete ? 'SORTEO FINALIZADO' : `Premio: ${currentPrize}/${totalPrizes}`

    return (
      <div
        className="relative w-full min-h-screen flex justify-center items-center flex-col overflow-hidden font-sans"
        style={{ backgroundColor: "#00449F" }}
      >
        <button
          onClick={toggleFullscreen}
          className="fixed right-4 top-4 z-50 cursor-pointer p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all duration-200 backdrop-blur-sm"
          aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        >
          {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
        <div className="w-full h-full">
          <div
            className="absolute inset-0 z-0"
            style={{
              background: "radial-gradient(circle at 50% 0%, #1e5bb8 0%, #00449F 60%, #001f4d 100%)",
            }}
          />

          <div
            className="absolute inset-0 z-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              WebkitMaskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
              maskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
            }}
          />

          <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 w-full max-w-3xl mx-auto py-8">
            {!isRaffleComplete ? (
              <ReelStage ref={reelStageRef} />
            ) : (
              <div className="text-center animate-pulse">
                <div className="text-6xl font-black text-yellow-400 mb-6">
                  {roundName}
                </div>
                <div className="text-5xl font-black text-white mb-4">
                  FINALIZADA
                </div>
                <div className="text-2xl text-white opacity-90 mt-8">
                  ¡Gracias por participar en nuestra rifa!
                </div>
                <div className="text-xl text-white opacity-80 mt-4">
                  Ganadores disponibles en la sección de <strong>Ganadores</strong>
                </div>
              </div>
            )}
            <div className={`text-center ${isRaffleComplete ? 'hidden' : ''}`}>
              <div className="text-4xl font-bold text-white">
                {prizeText}
              </div>
            </div>
          </div>

          <div className={`relative z-10 flex flex-col items-center gap-6 pb-8 mt-4 ${isRaffleComplete ? 'hidden' : ''}`}>
            <div
              className="px-5 py-2 rounded-full font-bold text-sm flex items-center gap-2 border"
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#F9A826",
                borderColor: "rgba(255,255,255,0.1)",
              }}
            >
              <span>{state.statusText}</span>
            </div>

            <button
              onClick={() => handleSpin(round)}
              disabled={state.isSpinning || state.tickets.length === 0 || isRaffleComplete}
              className={`px-14 py-4 rounded-lg border-none cursor-pointer font-black text-lg uppercase tracking-wider text-white transition-all duration-200 ${isRaffleComplete ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={{
                background: isRaffleComplete 
                  ? "linear-gradient(135deg, #6b7280 0%, #4b5563 100%)" 
                  : "linear-gradient(135deg, #F9A826 0%, #d97706 100%)",
                boxShadow: isRaffleComplete 
                  ? "0 10px 20px -5px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255,255,255,0.1)"
                  : "0 10px 20px -5px rgba(249, 168, 38, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
              onMouseEnter={(e) => {
                if (!isRaffleComplete) {
                  (e.target as HTMLButtonElement).style.transform = "translateY(-2px)"
                  ;(e.target as HTMLButtonElement).style.boxShadow =
                    "0 15px 30px -5px rgba(249, 168, 38, 0.6), inset 0 1px 0 rgba(255,255,255,0.3)"
                }
              }}
              onMouseLeave={(e) => {
                if (!isRaffleComplete) {
                  (e.target as HTMLButtonElement).style.transform = "translateY(0)"
                  ;(e.target as HTMLButtonElement).style.boxShadow =
                    "0 10px 20px -5px rgba(249, 168, 38, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)"
                }
              }}
            >
              {isRaffleComplete ? 'RONDA FINALIZADA' : state.isSpinning ? 'GIRANDO' : 'GENERAR GANADOR'}
            </button>
          </div>

          <ConfettiCanvas ref={confettiRef} />
        </div>
      </div>
    )
  }

  // Show full screen loader during initial data loading
  if (isInitialLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-xl">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando datos del sorteo</h2>
          <p className="text-gray-600 mt-2">Por favor espere mientras se cargan los datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full min-h-screen">
      <nav className="navbar">
        <div className="nav-logo">
          RI<span className="logo-accent">FÁCIL</span> 2025
        </div>
        <div className="nav-menu">
          <div className={`nav-item ${currentTab === "r1" ? "active" : ""}`}>
            <button className="nav-btn">
              <i className="fa-solid fa-dice-one"></i> <span>Ronda 1</span>{" "}
              <i className="fa-solid fa-chevron-down ml-2 text-xs"></i>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => switchTab("r1", "live")}>
                <i className="fa-solid fa-play-circle"></i> En Vivo
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r1", "tickets")}>
                <i className="fa-solid fa-ticket"></i> Tickets
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r1", "winners")}>
                <i className="fa-solid fa-user-check"></i> Ganadores
              </div>
            </div>
          </div>

          <div className={`nav-item ${currentTab === "r2" ? "active" : ""}`}>
            <button className="nav-btn">
              <i className="fa-solid fa-dice-two"></i> <span>Ronda 2</span>{" "}
              <i className="fa-solid fa-chevron-down ml-2 text-xs"></i>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => switchTab("r2", "live")}>
                <i className="fa-solid fa-play-circle"></i> En Vivo
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r2", "tickets")}>
                <i className="fa-solid fa-ticket"></i> Tickets
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r2", "winners")}>
                <i className="fa-solid fa-user-check"></i> Ganadores
              </div>
            </div>
          </div>

          <div className={`nav-item ${currentTab === "r3" ? "active" : ""}`}>
            <button className="nav-btn">
              <i className="fa-solid fa-dice-three"></i> <span>Ronda 3</span>{" "}
              <i className="fa-solid fa-chevron-down ml-2 text-xs"></i>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => switchTab("r3", "live")}>
                <i className="fa-solid fa-play-circle"></i> En Vivo
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r3", "tickets")}>
                <i className="fa-solid fa-ticket"></i> Tickets
              </div>
              <div className="dropdown-item" onClick={() => switchTab("r3", "winners")}>
                <i className="fa-solid fa-user-check"></i> Ganadores
              </div>
            </div>
          </div>

          <div className={`nav-item ${currentTab === "final" ? "active" : ""}`}>
            <button className="nav-btn" onClick={() => switchTab("final")}>
              <i className="fa-solid fa-trophy"></i> <span>Ronda Final</span>
            </button>
          </div>
        </div>
      </nav>

      {currentTab === "r1" && currentSubView === "live" && renderLiveView(1)}
      {currentTab === "r2" && currentSubView === "live" && renderLiveView(2)}
      {currentTab === "r3" && currentSubView === "live" && renderLiveView(3)}

      {(currentTab === "r1" || currentTab === "r2" || currentTab === "r3") &&
        (currentSubView === "tickets" || currentSubView === "winners") &&
        renderTable()}

      {currentTab === "final" && (
        <section className="section-container active-section">
          <div className="live-wrapper">
            <h1 className="text-4xl font-bold mb-4">GRAN FINAL</h1>
            <p className="text-xl text-gray-400">La ronda final se habilitará al terminar las rondas previas.</p>
            <i className="fa-solid fa-lock text-6xl text-orange-500 mt-8 opacity-50"></i>
          </div>
        </section>
      )}
    </div>
  )
}
