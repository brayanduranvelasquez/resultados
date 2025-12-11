"use client";

import { useState, useEffect, useRef } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import ReelStage from "@/components/reel-stage";
import TicketModal from "@/components/ticket-modal";
import ConfettiCanvas from "@/components/confetti-canvas";

export default function RifacilPage() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [statusText, setStatusText] = useState("Preparado para comenzar");
  const [showTicket, setShowTicket] = useState(false);
  const [winningCode, setWinningCode] = useState("------");
  const [currentTicketIndex, setCurrentTicketIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false));
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);
  const [tickets, setTickets] = useState<string[]>([]);
  const confettiRef = useRef<{ fire: () => void } | null>(null);
  const reelStageRef = useRef<{ spin: (code: string) => void } | null>(null);

  // Generar tickets al montar
  useEffect(() => {
    const REEL_COUNT = 8;
    const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_";
    const newTickets: string[] = [];

    for (let i = 0; i < 50; i++) {
      let code = "";
      for (let j = 0; j < REEL_COUNT; j++) {
        code += CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      newTickets.push(code);
    }

    setTickets(newTickets);
  }, []);

  const handleSpin = async () => {
    if (isSpinning || tickets.length === 0) return;

    setIsSpinning(true);
    setStatusText("BUSCANDO GANADOR...");

    const targetCode = tickets[currentTicketIndex];

    // Iniciar animación de rodillos
    if (reelStageRef.current) {
      reelStageRef.current.spin(targetCode);
    }

    // Después de 8 segundos (8 rodillos * 1 segundo cada uno), mostrar resultado
    setTimeout(() => {
      setIsSpinning(false);
      setStatusText("¡CÓDIGO ENCONTRADO!");

      if (confettiRef.current) {
        confettiRef.current.fire();
      }

      setTimeout(() => {
        setWinningCode(targetCode);
        setShowTicket(true);
        setCurrentTicketIndex((prev) => (prev + 1) % tickets.length);
      }, 800);
    }, 8000);
  };

  const handleCloseTicket = () => {
    setShowTicket(false);
    setStatusText("1 de 151");
  };

  return (
    <div
      className="relative w-full min-h-screen flex justify-center items-center flex-col overflow-hidden font-sans"
      style={{ backgroundColor: "#00449F" }}
    >
      {/* Fondo Gradiente */}
      <button
        onClick={toggleFullscreen}
        className="fixed right-4 top-4 z-50 cursor-pointer p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all duration-200 backdrop-blur-sm"
        aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      >
        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>
      <div className="w-full h-full max-h-[700px]">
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

        <div className="relative z-10 w-full flex justify-center items-center text-center pt-8">
          <img src="/logo.png" alt="Logo" className="h-30" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-8 w-full max-w-3xl mx-auto py-8">
          <ReelStage ref={reelStageRef} />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-6 pb-8 mt-4">
          <div
            className="px-5 py-2 rounded-full font-bold text-sm flex items-center gap-2 border"
            style={{
              background: "rgba(255,255,255,0.1)",
              color: "#F9A826",
              borderColor: "rgba(255,255,255,0.1)",
            }}
          >
            <span>{statusText}</span>
          </div>

          <button
            onClick={handleSpin}
            disabled={isSpinning || tickets.length === 0}
            className="px-14 py-4 rounded-lg border-none cursor-pointer font-black text-lg uppercase tracking-wider text-white transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #F9A826 0%, #d97706 100%)",
              boxShadow: "0 10px 20px -5px rgba(249, 168, 38, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.target as HTMLButtonElement).style.boxShadow =
                "0 15px 30px -5px rgba(249, 168, 38, 0.6), inset 0 1px 0 rgba(255,255,255,0.3)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(0)";
              (e.target as HTMLButtonElement).style.boxShadow =
                "0 10px 20px -5px rgba(249, 168, 38, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)";
            }}
            onMouseDown={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(1px)";
            }}
            onMouseUp={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(-2px)";
            }}
          >
            {isSpinning ? "GIRANDO" : "GENERAR GANADOR"}
          </button>
        </div>

        <TicketModal visible={showTicket} winningCode={winningCode} onClose={handleCloseTicket} />

        <ConfettiCanvas ref={confettiRef} />
      </div>
    </div>
  );
}
