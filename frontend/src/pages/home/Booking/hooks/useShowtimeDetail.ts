import { useEffect, useState } from "react";
import { message } from "antd";
import { showtimeService, type Showtime } from "@/services/showtimeService";
import movieService from "@/services/movieService";
import theaterService from "@/services/theaterService";
import type { Movie } from "@/types/Movie";
import type { Theater } from "@/types/Theater";
import type { Seat } from "@/types/Seat";
import { getErrorMessage } from "@/utils/getErrorMessage";

const sortSeats = (seats: Seat[]) =>
  [...seats].sort((a, b) => {
    const rowA = a.seatNumber.charAt(0);
    const rowB = b.seatNumber.charAt(0);
    if (rowA !== rowB) return rowA.localeCompare(rowB);
    return parseInt(a.seatNumber.slice(1), 10) - parseInt(b.seatNumber.slice(1), 10);
  });

export const useShowtimeDetail = (showtimeId: number) => {
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [theater, setTheater] = useState<Theater | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);

  useEffect(() => {
    if (!showtimeId) return;

    const fetchData = async () => {
      try {
        const st = await showtimeService.getById(showtimeId);
        setShowtime(st);
        setSeats(sortSeats(st.seats ?? []));

        const [movieData, theaterData] = await Promise.all([
          movieService.getMovieById(st.movieId),
          theaterService.getById(st.theaterId),
        ]);
        setMovie(movieData);
        setTheater(theaterData);
      } catch (err) {
        message.error(getErrorMessage(err, "Không tải được dữ liệu suất chiếu"));
      }
    };

    fetchData();
  }, [showtimeId]);

  return { showtime, movie, theater, seats, setSeats };
};
