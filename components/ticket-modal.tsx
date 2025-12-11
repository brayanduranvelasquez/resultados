"use client";
import Ticket from "./ticket";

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
        <div className="mb-6">
          <Ticket ticketNumber={winningCode} endDate="2025-12-19" ticket_price_dolar="5" />
        </div>

        <button
          onClick={onClose}
          className="w-full bg-blue-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-800 transition"
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
}
