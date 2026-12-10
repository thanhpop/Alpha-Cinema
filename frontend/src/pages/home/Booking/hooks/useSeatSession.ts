import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { message } from "antd";
import { seatSessionService } from "@/services/seatSessionService";
import { seatService } from "@/services/seatService";
import { createSeatStream } from "@/services/seatStreamService";
import type { Seat } from "@/types/Seat";
import { getErrorMessage } from "@/utils/getErrorMessage";

const MAX_SEATS = 8;
const RECONNECT_DELAY_MS = 3000;

export const useSeatSession = (
  showtimeId: number,
  seats: Seat[],
  setSeats: Dispatch<SetStateAction<Seat[]>>,
) => {
  const [holdSeatIds, setHoldSeatIds] = useState<number[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [expireAt, setExpireAt] = useState<string | null>(null);
  const [serverOffset, setServerOffset] = useState(0);

  const applyExpiry = (expire: string | null | undefined, serverTime: string) => {
    if (!expire) return;
    setExpireAt(expire);
    setServerOffset(new Date(serverTime).getTime() - Date.now());
  };

  useEffect(() => {
    if (!showtimeId) return;

    seatSessionService
      .startSession(showtimeId)
      .then((data) => applyExpiry(data.expireAt, data.serverTime))
      .catch((err) => message.error(getErrorMessage(err, "Không thể bắt đầu phiên giữ ghế")));

    seatService
      .getSeatStatus(showtimeId)
      .then(setHoldSeatIds)
      .catch(() => setHoldSeatIds([]));
  }, [showtimeId]);

  useEffect(() => {
    if (!showtimeId) return;

    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let closed = false;

    const connect = () => {
      eventSource = createSeatStream(showtimeId);

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setHoldSeatIds(data.holdSeatIds || []);
        setSeats((prev) =>
          prev.map((seat) =>
            data.soldSeatIds?.includes(seat.id) ? { ...seat, isReserved: true } : seat,
          ),
        );
      };

      eventSource.onerror = () => {
        eventSource?.close();
        if (!closed) reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
      };
    };

    connect();

    return () => {
      closed = true;
      clearTimeout(reconnectTimer);
      eventSource?.close();
    };
  }, [showtimeId, setSeats]);

  const seatsLoaded = seats.length > 0;

  useEffect(() => {
    if (!showtimeId || !seatsLoaded) return;

    seatSessionService
      .getSnapshot(showtimeId)
      .then((data) => {
        setHoldSeatIds(data.holdSeats || []);
        const mySeatIds: number[] = data.mySeats || [];
        setSelectedSeats(seats.filter((s) => mySeatIds.includes(s.id)));
        applyExpiry(data.expireAt, data.serverTime);
      })
      .catch(() => {});
    // Chỉ lấy snapshot một lần khi sơ đồ ghế vừa tải xong, không chạy lại mỗi lần SSE cập nhật ghế
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showtimeId, seatsLoaded]);

  const toggleSeat = async (seat: Seat) => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);
    const isHeldByOthers = holdSeatIds.includes(seat.id) && !isSelected;
    if (seat.isReserved || isHeldByOthers) return;

    if (!isSelected && selectedSeats.length >= MAX_SEATS) {
      message.warning(`Bạn chỉ được chọn tối đa ${MAX_SEATS} ghế!`);
      return;
    }

    try {
      if (isSelected) {
        await seatSessionService.removeSeats(showtimeId, [seat.id]);
        setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
      } else {
        await seatSessionService.addSeats(showtimeId, [seat.id]);
        setSelectedSeats((prev) => [...prev, seat]);
      }
    } catch (err) {
      message.error(getErrorMessage(err, "Không thể giữ ghế"));
    }
  };

  const clearSelection = () => setSelectedSeats([]);

  return {
    holdSeatIds,
    selectedSeats,
    expireAt,
    serverOffset,
    toggleSeat,
    clearSelection,
  };
};
