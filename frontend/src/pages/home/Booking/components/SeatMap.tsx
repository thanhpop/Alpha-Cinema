import { Typography } from "antd";
import type { Seat } from "@/types/Seat";
import CountdownBadge from "./CountdownBadge";

const { Text } = Typography;

type Props = {
  seats: Seat[];
  selectedSeats: Seat[];
  holdSeatIds: number[];
  timeLeft: number;
  onSeatClick: (seat: Seat) => void;
};

const LEGEND = [
  { label: "Ghế thường", className: "bg-white border-gray-300" },
  { label: "Đang chọn", className: "bg-[rgb(3,89,157)] border-blue-600" },
  { label: "Đang giữ", className: "bg-[rgb(63,183,249)] border-blue-400" },
  { label: "Đã đặt", className: "bg-gray-300 border-gray-300" },
];

const seatClassName = (reserved: boolean, selected: boolean, heldByOthers: boolean) => {
  if (reserved) return "bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed";
  if (selected)
    return "!bg-[rgb(3,89,157)] !border-[rgb(3,89,157)] text-white scale-110 shadow-lg z-10";
  if (heldByOthers)
    return "bg-[rgb(63,183,249)] border-blue-400 text-white cursor-not-allowed pointer-events-none";
  return "bg-white border-gray-300 text-gray-600 hover:bg-blue-50 hover:border-blue-400";
};

const SeatMap: React.FC<Props> = ({
  seats,
  selectedSeats,
  holdSeatIds,
  timeLeft,
  onSeatClick,
}) => {
  const seatsPerRow =
    seats.reduce((max, s) => Math.max(max, parseInt(s.seatNumber.slice(1), 10) || 0), 0) || 10;

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 min-h-[800px] animate-fade-in">
      <div className="flex flex-col items-center mb-16 px-12">
        <div className="w-full h-2 bg-gray-400 rounded shadow-md relative z-10" />
        <div className="w-full h-16 bg-gradient-to-b from-gray-200 to-transparent opacity-50 [clip-path:polygon(10%_0%,90%_0%,100%_100%,0%_100%)]" />
        <Text className="text-gray-400 mt-4 text-sm font-bold">MÀN HÌNH</Text>
      </div>

      <div className="overflow-x-auto pb-8">
        <div
          className="grid gap-2 md:gap-3 w-max mx-auto"
          style={{ gridTemplateColumns: `repeat(${seatsPerRow}, max-content)` }}
        >
          {seats.map((seat) => {
            const isSelected = selectedSeats.some((s) => s.id === seat.id);
            const isHeldByOthers = holdSeatIds.includes(seat.id) && !isSelected;

            return (
              <div
                key={seat.id}
                onClick={() => onSeatClick(seat)}
                className={`w-9 h-9 md:w-11 md:h-11 rounded-t-lg text-[10px] md:text-xs font-bold flex items-center justify-center cursor-pointer transition-all duration-200 select-none shadow-sm border ${seatClassName(
                  seat.isReserved,
                  isSelected,
                  isHeldByOthers,
                )}`}
              >
                {seat.seatNumber}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center mt-12 border-t border-gray-300 pt-8 gap-4">
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {LEGEND.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded border ${item.className}`} />
              <span className="text-sm text-gray-500">{item.label}</span>
            </div>
          ))}
        </div>
        <CountdownBadge timeLeft={timeLeft} />
      </div>
    </div>
  );
};

export default SeatMap;
