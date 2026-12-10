import instance from "@/config/axios";
import { mapPagedResult, toPagedParams, type PagedQuery, type PagedResult } from "@/types/Pagination";

export interface Seat {
  id: number;
  showtimeId: number;
  seatNumber: string;
  isReserved: boolean;
}

export interface Showtime {
  id: number;
  movieId: number;
  theaterId: number;
  roomId: number;
  roomName: string;
  showDate: string;
  showDateIso: string;
  showTime: string;
  showDateTimeText: string;
  endTime: string;
  isPast: boolean;
  price: number;
  totalSeats: number;
  availableSeats: number;
  seats?: Seat[];
}

type SeatDto = Partial<Record<keyof Seat, unknown>>;
type ShowtimeDto = Partial<Record<Exclude<keyof Showtime, "seats">, unknown>> & {
  seats?: SeatDto[];
};

function toShowtime(s: ShowtimeDto): Showtime {
  return {
    id: Number(s.id),
    movieId: Number(s.movieId),
    theaterId: Number(s.theaterId),
    roomId: Number(s.roomId),
    roomName: String(s.roomName ?? ""),
    showDate: String(s.showDate ?? ""),
    showDateIso: String(s.showDateIso ?? ""),
    showTime: String(s.showTime ?? ""),
    showDateTimeText: String(s.showDateTimeText ?? ""),
    endTime: String(s.endTime ?? ""),
    isPast: Boolean(s.isPast),
    price: Number(s.price),
    totalSeats: Number(s.totalSeats),
    availableSeats: Number(s.availableSeats),
    seats: Array.isArray(s.seats)
      ? s.seats.map((seat) => ({
          id: Number(seat.id),
          showtimeId: Number(seat.showtimeId),
          seatNumber: String(seat.seatNumber),
          isReserved: Boolean(seat.isReserved),
        }))
      : [],
  };
}

export type ShowtimeStatus = "upcoming" | "past";

export interface ShowtimeFilters {
  search?: string;
  theaterId?: number;
  roomId?: number;
  movieId?: number;
  date?: string;
  status?: ShowtimeStatus;
}

export const showtimeService = {

  async getAll(): Promise<Showtime[]> {
    const res = await instance.get("/showtimes");
    const list = res.data?.data ?? [];
    return Array.isArray(list) ? list.map(toShowtime) : [];
  },

  async getPaged(
    query: PagedQuery & ShowtimeFilters,
  ): Promise<PagedResult<Showtime>> {
    const res = await instance.get("/showtimes/paged", { params: toPagedParams(query) });
    return mapPagedResult(res.data.data, toShowtime);
  },

  // Các suất của một phòng trong một ngày (date: YYYY-MM-DD), dùng để xem trước khi xếp lịch
  async getRoomDay(roomId: number, date: string): Promise<Showtime[]> {
    const res = await showtimeService.getPaged({ page: 1, pageSize: 100, roomId, date });
    return res.items;
  },

  async getById(id: number): Promise<Showtime> {
    const res = await instance.get(`/showtimes/${id}`);
    if (!res.data?.data) throw new Error("Showtime not found");
    return toShowtime(res.data.data);
  },

  async create(payload: Partial<Showtime>): Promise<Showtime> {
    const res = await instance.post("/showtimes", payload);
    if (!res.data?.data) throw new Error("Create failed");
    return toShowtime(res.data.data);
  },

  async update(id: number, payload: Partial<Showtime>): Promise<Showtime> {
    const res = await instance.put(`/showtimes/${id}`, payload);
    if (!res.data?.data) throw new Error("Update failed");
    return toShowtime(res.data.data);
  },

  async delete(id: number): Promise<void> {
    await instance.delete(`/showtimes/${id}`);
  },


  async getByMovie(movieId: number): Promise<Showtime[]> {
    const res = await instance.get(`/showtimes/movie/${movieId}`);
    const list = res.data?.data ?? [];
    return Array.isArray(list) ? list.map(toShowtime) : [];
  },

  async getByTheater(theaterId: number): Promise<Showtime[]> {
    const res = await instance.get(`/showtimes/theater/${theaterId}`);
    const list = res.data?.data ?? [];
    return Array.isArray(list) ? list.map(toShowtime) : [];
  },
};
