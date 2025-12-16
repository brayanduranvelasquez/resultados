import { formatDate } from "../utils/formatDate";

export default function Ticket({
  ticketNumber,
  endDate,
  ticket_price_dolar,
}: {
  ticketNumber: string;
  endDate: string;
  ticket_price_dolar: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "auto",
        maxWidth: "300px",
        border: "1px solid #ddd",
        borderRadius: "6px",
        position: "relative",
        cursor: "default",
        transition: "border 0.3s ease-in-out",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "160px",
          left: ticket_price_dolar.length === 1 ? "15px" : ticket_price_dolar.length === 2 ? "9px" : "15px",
        }}
      >
        <p style={{ fontWeight: "bold", fontSize: "16px" }}>${ticket_price_dolar}</p>
      </div>

      <div style={{ position: "absolute", top: "275px", left: "4px", display: "flex", flexDirection: "column" }}>
        <p style={{ fontWeight: "bold", fontSize: "14px" }}>{formatDate(endDate, "DD/MM")}</p>
        <p style={{ fontWeight: "bold", fontSize: "16px" }}>{formatDate(endDate, "YYYY")}</p>
      </div>

      <div
        style={{
          position: "absolute",
          top: "128px",
          left: "-19px",
          width: "100%",
        }}
      >
        <p style={{ fontWeight: "bold", fontSize: "26px" }}>{ticketNumber}</p>
      </div>

      <img style={{ width: "100%", height: "auto" }} src={"/ticket.jpg"} alt={`ticket`} />
    </div>
  );
}
