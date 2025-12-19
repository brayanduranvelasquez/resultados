"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Maximize2, Minimize2, Loader2, RefreshCw } from "lucide-react"
import ReelStage from "@/components/reel-stage"
import ConfettiCanvas from "@/components/confetti-canvas"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { apiRequest } from "@/lib/api"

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
  position: number
}

export default function RifacilPage() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, router])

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
  const [completedRounds, setCompletedRounds] = useState<{ [key: number]: boolean }>({ 1: false, 2: false, 3: false })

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

  const [isShowingAll, setIsShowingAll] = useState(false)

  const confettiRef = useRef<{ fire: () => void } | null>(null)
  const reelStageRef = useRef<{ spin: (code: string) => void } | null>(null)

  const checkRoundCompletion = (roundData: any, totalPrizes: number): boolean => {
    if (!roundData.data || !Array.isArray(roundData.data)) return false
    const drawnCount = roundData.data.filter((w: any) => w.drawn === true).length
    return drawnCount >= totalPrizes
  }

  const fetchTickets = useCallback(
    async (forceFetchAll = false) => {
      try {
        setIsLoading(true)
        setError(null)

        const fetchPromises: Promise<any>[] = []
        const roundsToFetch: number[] = []

        if (forceFetchAll || !completedRounds[1]) {
          fetchPromises.push(apiRequest("/winners/giveaways/1"))
          roundsToFetch.push(1)
        } else {
          fetchPromises.push(Promise.resolve({ data: allTicketsData[1] }))
        }

        if (forceFetchAll || !completedRounds[2]) {
          fetchPromises.push(apiRequest("/winners/giveaways/2"))
          roundsToFetch.push(2)
        } else {
          fetchPromises.push(Promise.resolve({ data: allTicketsData[2] }))
        }

        if (forceFetchAll || !completedRounds[3]) {
          fetchPromises.push(apiRequest("/winners/giveaways/3"))
          roundsToFetch.push(3)
        } else {
          fetchPromises.push(Promise.resolve({ data: allTicketsData[3] }))
        }

        const [round1Data, round2Data, round3Data] = await Promise.all(fetchPromises)

        const round1Complete = checkRoundCompletion(round1Data, 50)
        const round2Complete = checkRoundCompletion(round2Data, 50)
        const round3Complete = checkRoundCompletion(round3Data, 42)

        setCompletedRounds({
          1: round1Complete,
          2: round2Complete,
          3: round3Complete,
        })

        setAllTicketsData({
          1: round1Data.data || [],
          2: round2Data.data || [],
          3: round3Data.data || [],
        })

        const processRoundDataForDisplay = (data: any, round: number) => {
          if (!data.data || !Array.isArray(data.data)) return []

          const drawnWinners = data.data.filter((winner: any) => winner.drawn === true)

          return drawnWinners.map((winner: any) => ({
            id: winner.id,
            code: winner.code || "--------",
            prize: winner.award?.name || `Premio ${winner.position} - Ronda ${round}`,
            cedula: winner.dni || "N/A",
            fullname:
              winner.first_name && winner.last_name
                ? `${winner.first_name} ${winner.last_name}`.toUpperCase()
                : "GANADOR POR ANUNCIAR",
            revealed: true,
            round: round,
            position: winner.position,
          }))
        }

        const round1Items = processRoundDataForDisplay(round1Data, 1)
        const round2Items = processRoundDataForDisplay(round2Data, 2)
        const round3Items = processRoundDataForDisplay(round3Data, 3)

        const allItems = [...round1Items, ...round2Items, ...round3Items]
        setLotteryData(allItems)

        const getAllCodes = (data: any) => {
          if (!data.data || !Array.isArray(data.data)) return []
          return data.data.map((winner: any) => winner.code)
        }

        const allRound1Codes = getAllCodes(round1Data)
        const allRound2Codes = getAllCodes(round2Data)
        const allRound3Codes = getAllCodes(round3Data)

        setTickets({
          1: allRound1Codes,
          2: allRound2Codes,
          3: allRound3Codes,
        })

        const round1DrawnCount = round1Data.data?.filter((w: any) => w.drawn === true).length || 0
        const round2DrawnCount = round2Data.data?.filter((w: any) => w.drawn === true).length || 0
        const round3DrawnCount = round3Data.data?.filter((w: any) => w.drawn === true).length || 0

        setRound1State((prev) => ({
          ...prev,
          tickets: allRound1Codes,
          currentTicketIndex: round1DrawnCount,
          statusText: `Preparado para comenzar`,
        }))

        setRound2State((prev) => ({
          ...prev,
          tickets: allRound2Codes,
          currentTicketIndex: round2DrawnCount,
          statusText: `Preparado para comenzar`,
        }))

        setRound3State((prev) => ({
          ...prev,
          tickets: allRound3Codes,
          currentTicketIndex: round3DrawnCount,
          statusText: `Preparado para comenzar`,
        }))

        setWinners({
          1:
            round1Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) ||
            [],
          2:
            round2Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) ||
            [],
          3:
            round3Data.data?.filter((w: Winner) => w.drawn).sort((a: Winner, b: Winner) => a.position - b.position) ||
            [],
        })
      } catch (err) {
        console.error("Error fetching tickets:", err)
        setError(`Error al cargar los tickets: ${err instanceof Error ? err.message : String(err)}`)
      } finally {
        setIsLoading(false)
        setIsInitialLoading(false)
      }
    },
    [completedRounds, allTicketsData],
  )

  useEffect(() => {
    fetchTickets(true)
  }, [])

  useEffect(() => {
    if (currentSubView === "tickets" || currentSubView === "winners") {
      const allRoundsComplete = completedRounds[1] && completedRounds[2] && completedRounds[3]

      if (!allRoundsComplete) {
        const pollInterval = setInterval(() => {
          fetchTickets()
        }, 5000)

        return () => clearInterval(pollInterval)
      }
    }
  }, [currentSubView, fetchTickets, completedRounds])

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

  const markTicketAsDrawn = async (roundNumber: number) => {
    if (isShowingAll) return
    try {
      console.log("🚀 Marking next ticket as drawn for round:", roundNumber)
      const result = await apiRequest(`/winners/drawn/${roundNumber}`, {
        method: "POST",
      })
      console.log(`✅ Next ticket for round ${roundNumber} marked as drawn successfully:`, result)
      return result
    } catch (err) {
      alert("Por favor, compruebe la conexión a internet e intentelo nuevamente.")
      console.error(`❌ Error marking next ticket for round ${roundNumber} as drawn:`, err)
      throw err
    }
  }

  const showAllWinnersRapidly = async (round: number) => {
    let state, setState, totalPrizes

    if (round === 1) {
      state = round1State
      setState = setRound1State
      totalPrizes = 50
    } else if (round === 2) {
      state = round2State
      setState = setRound2State
      totalPrizes = 50
    } else {
      state = round3State
      setState = setRound3State
      totalPrizes = 42
    }

    if (state.isSpinning || state.tickets.length === 0 || state.currentTicketIndex >= totalPrizes) {
      return
    }

    setIsShowingAll(true)
    const remainingTickets = state.tickets.slice(state.currentTicketIndex)

    for (let i = 0; i < remainingTickets.length; i++) {
      const isLastWinner = i === remainingTickets.length - 1
      const targetCode = remainingTickets[i]
      const isLastPrize = state.currentTicketIndex + i === totalPrizes - 1

      setState((prev) => ({
        ...prev,
        isSpinning: true,
        statusText: isLastWinner ? "¡ÚLTIMO GANADOR!" : `Generando ganador ${i + 1} de ${remainingTickets.length}`,
        winningCode: targetCode,
        showTicket: true,
        currentTicketIndex: prev.currentTicketIndex + 1,
      }))

      if (reelStageRef.current) {
        reelStageRef.current.spin(targetCode)
      }

      if (isLastWinner && confettiRef.current) {
        confettiRef.current.fire()
      }

      await new Promise((resolve) => setTimeout(resolve, 600))
    }

    try {
      const allRoundTickets = allTicketsData[round] || []
      const lastWinner = allRoundTickets.find((w: Winner) => w.code === remainingTickets[remainingTickets.length - 1])

      if (lastWinner && lastWinner.id) {
        await markTicketAsDrawn(round)
        await fetchTickets()
      }
    } catch (error) {
      console.error("Error marking round as drawn:", error)
    } finally {
      setIsShowingAll(false)
    }
  }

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

    if (state.isSpinning || state.tickets.length === 0 || state.currentTicketIndex >= totalPrizes) {
      return
    }

    const targetCode = state.tickets[state.currentTicketIndex]
    const isLastPrize = state.currentTicketIndex === totalPrizes - 1

    console.log("=== HANDLE SPIN DEBUG ===")
    console.log("Round:", round)
    console.log("Current ticket index:", state.currentTicketIndex)
    console.log("Target code:", targetCode)
    console.log("All tickets data for round:", allTicketsData[round])

    setState((prev) => ({
      ...prev,
      isSpinning: true,
      statusText: isLastPrize ? "ÚLTIMO PREMIO!" : "BUSCANDO GANADOR...",
    }))

    await new Promise((resolve) => setTimeout(resolve, 50))

    if (reelStageRef.current) {
      reelStageRef.current.spin(targetCode)
    }

    setTimeout(async () => {
      setState((prev) => ({
        ...prev,
        isSpinning: false,
        statusText: isLastPrize ? "¡ÚLTIMO GANADOR!" : "¡CÓDIGO ENCONTRADO!",
      }))

      if (confettiRef.current) {
        confettiRef.current.fire()
      }

      const allRoundTickets = allTicketsData[round] || []
      console.log("=== POST DEBUG ===")
      console.log("All round tickets:", allRoundTickets)
      console.log("Looking for code:", targetCode)

      const winnerData = allRoundTickets.find((w: Winner) => w.code === targetCode)
      console.log("Winner data found:", winnerData)

      if (winnerData && winnerData.id) {
        console.log("✅ Calling markTicketAsDrawn with ID:", winnerData.id)
        try {
          await markTicketAsDrawn(winnerData.id)
          console.log("✅ POST completed successfully")
        } catch (error) {
          console.error("❌ Error in markTicketAsDrawn:", error)
        }

        await new Promise((resolve) => setTimeout(resolve, 500))
      } else {
        console.error("❌ No winner data found for code:", targetCode)
        console.error(
          "Available codes in allRoundTickets:",
          allRoundTickets.map((w: Winner) => w.code),
        )
      }

      setTimeout(async () => {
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

        await fetchTickets()
      }, 200)
    }, 3000)
  }

  const switchTab = (tab: string, subView = "tickets") => {
    setCurrentTab(tab)
    setCurrentSubView(subView)
  }

  const getRoundData = (round: number, view: string) => {
    const roundData = [...lotteryData.filter((item) => item.round === round)]
    roundData.sort((a, b) => a.position - b.position)

    if (view === "tickets") {
      return roundData
    } else {
      return roundData.filter((item) => item.revealed)
    }
  }

  const renderTable = () => {
    if (error) {
      return (
        <div className="p-8 text-center">
          <div className="text-red-500 mb-4">{error}</div>
          <button
            onClick={() => fetchTickets(true)}
            disabled={isLoading}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold flex items-center gap-2 mx-auto transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "Recargando..." : "Volver a cargar"}
          </button>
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
      subtitle = currentSubView === "tickets" ? "Lista de Premios" : "Ganadores"
    } else if (currentTab === "r2") {
      data = getRoundData(2, currentSubView)
      roundWinners = winners[2] || []
      title = "Ronda 2"
      subtitle = currentSubView === "tickets" ? "Lista de Premios" : "Ganadores"
    } else if (currentTab === "r3") {
      data = getRoundData(3, currentSubView)
      roundWinners = winners[3] || []
      title = "Ronda 3"
      subtitle = currentSubView === "tickets" ? "Lista de Premios" : "Ganadores"
    }

    return (
      <section className="section-container active-section a">
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                {currentSubView !== "winners" && (
                  <>
                    <th className="col-code">CÓDIGO</th>
                    <th className="col-prize">PREMIO</th>
                  </>
                )}
                {currentSubView === "winners" && (
                  <>
                    <th>C.I.</th>
                    <th>GANADORES</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {currentSubView === "winners" ? (
                roundWinners.length > 0 ? (
                  roundWinners.map((winner) => (
                    <tr key={winner.id} className="row-revealed">
                      <td className="col-index">{winner.position}°</td>
                      <td>{winner.dni}</td>
                      <td>{`${winner.first_name} ${winner.last_name}`}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="text-center py-4 text-gray-400">
                      No hay ganadores aún
                    </td>
                  </tr>
                )
              ) : data.length > 0 ? (
                data.map((item) => (
                  <tr key={item.id} className={item.revealed ? "row-revealed" : "row-pending"}>
                    <td className="col-index">{item.position}°</td>
                    <td className="col-code">{item.code}</td>
                    <td className="col-prize">{item.prize}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center py-4 text-gray-400">
                    No hay tickets aún
                  </td>
                </tr>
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
      roundName = "PRIMERA RONDA"
    } else if (round === 2) {
      state = round2State
      totalPrizes = 50
      roundName = "SEGUNDA RONDA"
    } else {
      state = round3State
      totalPrizes = 42
      roundName = "TERCERA RONDA"
    }

    const currentPrize = state.currentTicketIndex + 1
    const isRaffleComplete = completedRounds[round]
    const prizeText = isRaffleComplete ? "SORTEO FINALIZADO" : ``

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
                <div className="text-6xl font-black text-yellow-400 mb-6">{roundName}</div>
                <div className="text-5xl font-black text-white mb-4">FINALIZADA</div>
              </div>
            )}
            <div className={`text-center ${isRaffleComplete ? "hidden" : ""}`}>
              <div className="text-4xl font-bold text-white">{prizeText}</div>
            </div>
          </div>

          <div
            className={`relative z-10 flex flex-col items-center gap-6 pb-8 mt-4 ${isRaffleComplete ? "hidden" : ""}`}
          >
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

            <div className="flex flex-col gap-4 w-full max-w-md">
              {!isRaffleComplete && state.currentTicketIndex < totalPrizes && (
                <button
                  onClick={() => showAllWinnersRapidly(round)}
                  disabled={state.isSpinning || state.tickets.length === 0 || isRaffleComplete}
                  className={`px-14 py-4 rounded-lg border-none cursor-pointer font-black text-lg uppercase tracking-wider text-white transition-all duration-200 ${
                    isRaffleComplete ? "opacity-50 cursor-not-allowed" : ""
                  }`}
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
                      ;(e.target as HTMLButtonElement).style.transform = "translateY(-2px)"
                      ;(e.target as HTMLButtonElement).style.boxShadow =
                        "0 15px 30px -5px rgba(249, 168, 38, 0.6), inset 0 1px 0 rgba(255,255,255,0.3)"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isRaffleComplete) {
                      ;(e.target as HTMLButtonElement).style.transform = "translateY(0)"
                      ;(e.target as HTMLButtonElement).style.boxShadow =
                        "0 10px 20px -5px rgba(249, 168, 38, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)"
                    }
                  }}
                >
                  {isShowingAll ? "GENERANDO GANADORES..." : "GENERAR GANADORES"}
                </button>
              )}
            </div>
          </div>

          <ConfettiCanvas ref={confettiRef} />
        </div>
      </div>
    )
  }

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
          RI<span className="logo-accent">FÁCIL</span>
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
