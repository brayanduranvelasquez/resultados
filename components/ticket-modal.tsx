"use client";

interface TicketModalProps {
  visible: boolean;
  winningCode: string;
  onClose: () => void;
}

export default function TicketModal({ visible, winningCode, onClose }: TicketModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(8px)",
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transition: "opacity 0.4s ease",
      }}
    >
      <div
        className="bg-white rounded-2xl p-3 text-center flex flex-col items-center"
        style={{
          color: "#1e293b",
          transform: visible ? "scale(1) translateY(0)" : "scale(0.9) translateY(20px)",
          transition: "transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          border: "4px solid #00449F",
        }}
      >
        <div className="w-full max-w-md">
          <div className="relative overflow-hidden rounded-xl p-6 shadow-lg">
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-blue-100 opacity-30"></div>
            <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-blue-200 opacity-20"></div>
            
            {/* Winning code with animation */}
            <div className="relative z-10 mb-6">
              <p className="text-5xl font-extrabold bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                {winningCode}
              </p>
              <p className="text-sm text-blue-600 font-medium mt-1">CÓDIGO GANADOR</p>
            </div>
            
            {/* Prize image with subtle scale animation on hover */}
            <div className="relative z-10 mb-6 transform transition-transform duration-300 hover:scale-105">
              <div className="mx-auto flex w-full h-full max-w-[600px] items-center justify-center rounded-xl bg-white p-2 shadow-lg">
                <img 
                  src="https://api-slam.rifacil.tech/uploads/awards/bd1o3ccpge7netpnc8gjz3id.jpg" 
                  alt="Premio" 
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
            </div>
            
            {/* Prize name with decorative underline */}
            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-gray-800">AUTOMOVIL DE MUESTRA</h3>
              <div className="mx-auto mt-2 h-1 w-16 rounded-full bg-linear-to-r from-blue-400 to-blue-600"></div>
            </div>
            
            {/* Confetti effect container (will be handled by JS) */}
            <div id="confetti-container" className="absolute inset-0 overflow-hidden pointer-events-none"></div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="group relative w-full max-w-xs overflow-hidden rounded-lg bg-linear-to-r from-blue-600 to-blue-800 px-6 py-3 text-lg font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:from-blue-700 hover:to-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span className="relative z-10 flex items-center justify-center">
            <span className="mr-2">🎉</span>
            <span>CONTINUAR</span>
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
          <span className="absolute inset-0 bg-linear-to-r from-blue-500 to-blue-700 opacity-0 transition-opacity duration-300 group-hover:opacity-20"></span>
        </button>
      </div>
    </div>
  );
}
