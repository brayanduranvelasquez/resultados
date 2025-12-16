"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { JSX } from "react/jsx-runtime";

interface ReelStageRef {
  spin: (code: string) => void;
}

interface ReelState {
  cells: JSX.Element[] | null;
  isBlurring: boolean;
}

const ReelStage = forwardRef<ReelStageRef>((_, ref) => {
  const REEL_COUNT = 8;
  const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const STOP_INTERVAL = 1000;

  const [reels, setReels] = useState<ReelState[]>(
    Array(REEL_COUNT)
      .fill(null)
      .map(() => ({ cells: null, isBlurring: false }))
  );
  const reelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stripRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Inicializar rodillos
  useEffect(() => {
    reelRefs.current = Array(REEL_COUNT).fill(null);
    stripRefs.current = Array(REEL_COUNT).fill(null);
  }, []);

  const getCellHeight = () => {
    return typeof window !== "undefined" && window.innerWidth < 600 ? 80 : 140;
  };

  const stopReel = (index: number, targetChar: string) => {
    const strip = stripRefs.current[index];
    if (!strip) return;

    const cellHeight = getCellHeight();

    // Quitar animación infinita
    const reel = reelRefs.current[index];
    if (reel) {
      reel.classList.remove("is-blurring");
    }

    const LANDING_LENGTH = 5;
    const finalCells: JSX.Element[] = [];

    for (let k = 0; k < LANDING_LENGTH; k++) {
      finalCells.push(
        <div key={`landing-${k}`} className="reel-cell">
          {CHARS[Math.floor(Math.random() * CHARS.length)]}
        </div>
      );
    }

    finalCells.push(
      <div key="winner" className="reel-cell winner-cell" data-winner="true">
        {targetChar}
      </div>
    );

    // Actualizar estado con todas las celdas de aterrizaje
    setReels((prev) => {
      const newReels = [...prev];
      newReels[index] = { cells: finalCells, isBlurring: false };
      return newReels;
    });

    // Resetear posición instantáneamente
    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";

    // Forzar reflujo
    void strip.offsetWidth;

    // Animar hacia el ganador
    const finalY = -1 * (LANDING_LENGTH * cellHeight);

    setTimeout(() => {
      strip.style.transition = "transform 0.5s cubic-bezier(0.15, 0.9, 0.35, 1.2)";
      strip.style.transform = `translateY(${finalY}px)`;
    }, 10);
  };

  useImperativeHandle(ref, () => ({
    spin: (code: string) => {
      // Activar blur en todos los rodillos
      for (let i = 0; i < REEL_COUNT; i++) {
        const reel = reelRefs.current[i];
        const strip = stripRefs.current[i];

        if (reel && strip) {
          const blurCells: JSX.Element[] = [];
          for (let k = 0; k < 12; k++) {
            blurCells.push(
              <div key={`blur-${k}`} className="reel-cell">
                {CHARS[Math.floor(Math.random() * CHARS.length)]}
              </div>
            );
          }

          reel.classList.add("is-blurring");

          // Actualizar strips con celdas aleatorias
          setReels((prev) => {
            const newReels = [...prev];
            newReels[i] = { cells: blurCells, isBlurring: true };
            return newReels;
          });

          // Programar parada escalonada
          const stopTime = STOP_INTERVAL * (i + 1);
          setTimeout(() => {
            stopReel(i, code[i]);
          }, stopTime);
        }
      }
    },
  }));

  return (
    <div>
      <style>{`
        .reel-col {
          width: 80px;
          height: 140px;
          background: #3F3F3F;
          overflow: hidden;
          position: relative;
          border-radius: 6px;
          box-shadow: 
            inset 0 25px 25px -10px rgba(0,0,0,0.9),
            inset 0 -25px 25px -10px rgba(0,0,0,0.9),
            0 0 0 1px #2a2a2a;
        }

        .reel-col::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 40%;
          background: linear-gradient(to bottom, rgba(255,255,255,0.08) 0%, transparent 100%);
          pointer-events: none;
          z-index: 5;
        }

        .reel-strip {
          will-change: transform;
          text-align: center;
        }

        .reel-cell {
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3.5rem;
          font-weight: 900;
          color: #FFFFFF;
          text-shadow: 0 2px 5px rgba(0,0,0,0.5);
        }

        @keyframes scrollInfinite {
          0% { transform: translateY(0); }
          100% { transform: translateY(calc(-1 * 140px * 10)); }
        }

        .is-blurring .reel-strip {
          animation: scrollInfinite 0.3s linear infinite;
          filter: blur(4px);
        }

        .reel-cell.winner-cell {
          color: #F9A826;
          animation: winPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          text-shadow: 
            0 0 20px rgba(249, 168, 38, 0.6),
            0 0 40px rgba(249, 168, 38, 0.3);
          z-index: 10;
          position: relative;
        }

        @keyframes winPop {
          0% { transform: scale(0.5); opacity: 0; }
          50% { transform: scale(1.4); opacity: 1; }
          100% { transform: scale(1.1); opacity: 1; }
        }

        @media (max-width: 600px) {
          .reel-col {
            width: 40px;
            height: 80px;
          }
          .reel-cell {
            font-size: 2rem;
            height: 80px;
          }
        }
      `}</style>
      <div
        className="flex gap-2 p-4 rounded-lg backdrop-blur-sm border"
        style={{
          background: "rgba(0, 0, 0, 0.4)",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.5)",
          borderColor: "rgba(255,255,255,0.1)",
          borderBottom: "2px solid #F9A826",
          transform: "perspective(1000px) rotateX(5deg)",
        }}
      >
        {reels.map((reel, index) => (
          <div
            key={index}
            ref={(el) => {
              if (el) reelRefs.current[index] = el;
            }}
            className="reel-col"
          >
            <div
              ref={(el) => {
                if (el) stripRefs.current[index] = el;
              }}
              className="reel-strip"
            >
              {reel.cells ? reel.cells : <div className="reel-cell">0</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

ReelStage.displayName = "ReelStage";

export default ReelStage;
