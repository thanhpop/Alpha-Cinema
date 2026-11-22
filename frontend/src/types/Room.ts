export interface Room {
  id: number;
  theaterId: number;
  theaterName: string;
  name: string;
  rowCount: number;
  seatsPerRow: number;
  totalSeats: number;
  showtimeCount: number;
}

export const MAX_ROOM_ROWS = 26;
export const MAX_SEATS_PER_ROW = 30;
