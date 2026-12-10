import instance from "@/config/axios";
import type { Room } from "@/types/Room";
import {
  mapPagedResult,
  toPagedParams,
  type PagedQuery,
  type PagedResult,
} from "@/types/Pagination";

export type RoomPayload = Pick<
  Room,
  "theaterId" | "name" | "rowCount" | "seatsPerRow"
>;

function toRoom(r: Partial<Record<keyof Room, unknown>>): Room {
  return {
    id: Number(r.id),
    theaterId: Number(r.theaterId),
    theaterName: String(r.theaterName ?? ""),
    name: String(r.name ?? ""),
    rowCount: Number(r.rowCount) || 0,
    seatsPerRow: Number(r.seatsPerRow) || 0,
    totalSeats: Number(r.totalSeats) || 0,
    showtimeCount: Number(r.showtimeCount) || 0,
  };
}

export interface RoomFilters {
  search?: string;
  theaterId?: number;
}

export const roomService = {
  async getPaged(query: PagedQuery & RoomFilters): Promise<PagedResult<Room>> {
    const res = await instance.get("/rooms/paged", {
      params: toPagedParams(query),
    });
    return mapPagedResult(res.data.data, toRoom);
  },

  async getRooms(theaterId?: number): Promise<Room[]> {
    const res = await instance.get("/rooms", {
      params: theaterId ? { theaterId } : undefined,
    });
    const list = res.data?.data ?? [];
    return (Array.isArray(list) ? list : []).map(toRoom);
  },

  async createRoom(payload: RoomPayload): Promise<Room> {
    const res = await instance.post("/rooms", payload);
    return toRoom(res.data.data);
  },

  async updateRoom(id: number, payload: RoomPayload): Promise<Room> {
    const res = await instance.put(`/rooms/${id}`, payload);
    return toRoom(res.data.data);
  },

  async deleteRoom(id: number): Promise<void> {
    await instance.delete(`/rooms/${id}`);
  },
};

export default roomService;
