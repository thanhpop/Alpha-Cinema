const SEAT_SIZE = 34;
const GAP = 6;

interface SeatMapProps {
  rowCount: number;
  seatsPerRow: number;
}

const SeatMap: React.FC<SeatMapProps> = ({ rowCount, seatsPerRow }) => {
  const rows = Array.from({ length: rowCount }, (_, i) =>
    String.fromCharCode(65 + i),
  );

  const rowLabel = (label: string) => (
    <div
      style={{
        width: 20,
        textAlign: "center",
        fontWeight: 600,
        color: "#8c8c8c",
      }}
    >
      {label}
    </div>
  );

  return (
    <div style={{ overflowX: "auto", paddingBottom: 8 }}>
      <div style={{ width: "max-content", margin: "0 auto" }}>
        <div
          style={{
            margin: "0 28px 24px",
            padding: "4px 0",
            borderTop: "4px solid #8c8c8c",
            borderRadius: "50% 50% 0 0 / 12px 12px 0 0",
            textAlign: "center",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: 2,
            color: "#8c8c8c",
          }}
        >
          MÀN HÌNH
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
          {rows.map((row) => (
            <div
              key={row}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              {rowLabel(row)}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${seatsPerRow}, ${SEAT_SIZE}px)`,
                  gap: GAP,
                }}
              >
                {Array.from({ length: seatsPerRow }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      height: SEAT_SIZE,
                      borderRadius: "8px 8px 3px 3px",
                      border: "1px solid #d9d9d9",
                      background: "#fff",
                      color: "#595959",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      userSelect: "none",
                    }}
                  >
                    {row}
                    {i + 1}
                  </div>
                ))}
              </div>
              {rowLabel(row)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SeatMap;
