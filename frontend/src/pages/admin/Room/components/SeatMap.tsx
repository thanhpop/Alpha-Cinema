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
    <div className="w-5 text-center font-semibold text-[#8c8c8c]">
      {label}
    </div>
  );

  return (
    <div className="overflow-x-auto pb-2">
      <div className="w-max mx-auto my-0">
        <div className="mt-0 mx-7 mb-6 py-1 px-0 border-t-4 border-t-[#8c8c8c] rounded-[50%_50%_0_0/12px_12px_0_0] text-center text-[12px] font-semibold tracking-[2px] text-[#8c8c8c]">
          MÀN HÌNH
        </div>

        <div className="flex flex-col" style={{ gap: GAP }}>
          {rows.map((row) => (
            <div key={row} className="flex items-center gap-2">
              {rowLabel(row)}
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${seatsPerRow}, ${SEAT_SIZE}px)`,
                  gap: GAP,
                }}
              >
                {Array.from({ length: seatsPerRow }, (_, i) => (
                  <div
                    key={i}
                    className="rounded-[8px_8px_3px_3px] border border-[#d9d9d9] bg-white text-[#595959] text-[11px] font-semibold flex items-center justify-center select-none"
                    style={{
                      height: SEAT_SIZE,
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
