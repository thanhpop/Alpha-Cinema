using backend.DTO.Common;
using backend.Data;
using backend.Helpers;
using backend.DTO.Seat;
using backend.DTO.Showtime;
using backend.Exceptions;
using backend.Model;
using backend.Service.Interfaces;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services.Implementations
{
    public class ShowtimeService : IShowtimeService
    {
        private const int CleaningMinutes = 15;

        private readonly AppDbContext _db;
        private readonly ISeatService _seatService;

        public ShowtimeService(AppDbContext db, ISeatService seatService)
        {
            _db = db;
            _seatService = seatService;
        }

        public async Task<IEnumerable<ShowtimeDto>> GetAllAsync()
        {
            var list = await _db.Showtimes
                                .AsNoTracking()
                                .Include(s => s.Room)
                                .Include(s => s.Seats)
                                .OrderBy(s => s.ShowDate)
                                .ThenBy(s => s.ShowTime)
                                .ToListAsync();

            return list.Select(s => MapToDto(s));
        }

        public async Task<PagedResult<ShowtimeDto>> GetPagedAsync(ShowtimePagedQuery query)
        {
            var q = _db.Showtimes.AsNoTracking();

            if (query.Keyword is { } kw)
            {
                q = q.Where(s => (s.Movie.title != null && s.Movie.title.Contains(kw)) ||
                                 (s.Room.Theater.name != null && s.Room.Theater.name.Contains(kw)) ||
                                 s.Room.Name.Contains(kw));
            }

            if (query.TheaterId is { } theaterId)
                q = q.Where(s => s.Room.TheaterId == theaterId);

            if (query.RoomId is { } roomId)
                q = q.Where(s => s.RoomId == roomId);

            if (query.MovieId is { } movieId)
                q = q.Where(s => s.MovieId == movieId);

            if (query.Date is { } date)
            {
                var day = date.Date;
                q = q.Where(s => s.ShowDate == day);
            }

            var today = DateTimeHelper.Today;
            var nowTime = DateTimeHelper.Now.TimeOfDay;
            var status = query.Status?.Trim().ToLowerInvariant();

            if (status == "upcoming")
                q = q.Where(s => s.ShowDate > today || (s.ShowDate == today && s.ShowTime >= nowTime));
            else if (status == "past")
                q = q.Where(s => s.ShowDate < today || (s.ShowDate == today && s.ShowTime < nowTime));

            // Xem theo ngày hoặc suất sắp chiếu thì suất gần nhất lên đầu; còn lại suất mới nhất lên đầu
            var ascending = query.Date.HasValue || status == "upcoming";
            var ordered = ascending
                ? q.OrderBy(s => s.ShowDate).ThenBy(s => s.ShowTime)
                : q.OrderByDescending(s => s.ShowDate).ThenByDescending(s => s.ShowTime);

            var paged = await ordered
                .Include(s => s.Room)
                .Include(s => s.Movie)
                .ToPagedResultAsync(query);

            return paged.Map(s => MapToDto(s, includeSeats: false));
        }

        public async Task<ShowtimeDto> GetByIdAsync(long id)
        {
            var s = await _db.Showtimes.AsNoTracking()
                        .Include(x => x.Room)
                        .Include(x => x.Seats)
                        .FirstOrDefaultAsync(x => x.Id == id)
                        ?? throw ShowtimeNotFound();

            return MapToDto(s);
        }

        public async Task<IEnumerable<ShowtimeDto>> GetByMovieAsync(long movieId)
        {
            var list = await _db.Showtimes.AsNoTracking()
                            .Where(x => x.MovieId == movieId)
                            .Include(x => x.Room)
                            .Include(x => x.Seats)
                            .OrderBy(x => x.ShowDate).ThenBy(x => x.ShowTime)
                            .ToListAsync();

            return list.Select(s => MapToDto(s));
        }

        public async Task<IEnumerable<ShowtimeDto>> GetByTheaterAsync(long theaterId)
        {
            var list = await _db.Showtimes.AsNoTracking()
                            .Where(x => x.Room.TheaterId == theaterId)
                            .Include(x => x.Room)
                            .Include(x => x.Seats)
                            .OrderBy(x => x.ShowDate).ThenBy(x => x.ShowTime)
                            .ToListAsync();

            return list.Select(s => MapToDto(s));
        }

        public async Task<ShowtimeDto> CreateAsync(ShowtimeDto dto)
        {
            var duration = await GetMovieDurationAsync(dto.MovieId, dto.ShowDate);
            var room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == dto.RoomId) ?? throw RoomNotFound();
            var time = DateTimeHelper.ParseTimeOrThrow(dto.ShowTime, "Giờ chiếu");

            await EnsureRoomAvailableAsync(room, dto.ShowDate.Date, time, duration, null);

            var seats = BuildSeats(room);
            var entity = new Showtime
            {
                MovieId = dto.MovieId,
                Room = room,
                ShowDate = dto.ShowDate.Date,
                ShowTime = time,
                Price = dto.Price,
                TotalSeats = seats.Count,
                AvailableSeats = seats.Count,
                Seats = seats
            };

            _db.Showtimes.Add(entity);
            await _db.SaveChangesAsync();

            return MapToDto(entity);
        }

        public async Task<ShowtimeDto> UpdateAsync(long id, ShowtimeDto dto)
        {
            var existing = await _db.Showtimes
                                    .Include(s => s.Room)
                                    .Include(s => s.Seats)
                                    .FirstOrDefaultAsync(s => s.Id == id)
                                    ?? throw ShowtimeNotFound();

            var duration = await GetMovieDurationAsync(dto.MovieId, dto.ShowDate);
            var time = DateTimeHelper.ParseTimeOrThrow(dto.ShowTime, "Giờ chiếu");

            if (existing.RoomId != dto.RoomId)
            {
                if (existing.Seats.Any(se => se.IsReserved || se.ReservationId != null))
                    throw new ConflictException("Suất chiếu đã có vé đặt, không thể đổi phòng chiếu.");

                var room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == dto.RoomId) ?? throw RoomNotFound();
                var seats = BuildSeats(room);

                _db.Seats.RemoveRange(existing.Seats);
                existing.Room = room;
                existing.Seats = seats;
                existing.TotalSeats = seats.Count;
                existing.AvailableSeats = seats.Count;
            }

            await EnsureRoomAvailableAsync(existing.Room, dto.ShowDate.Date, time, duration, id);

            existing.MovieId = dto.MovieId;
            existing.ShowDate = dto.ShowDate.Date;
            existing.ShowTime = time;
            existing.Price = dto.Price;

            await _db.SaveChangesAsync();

            return MapToDto(existing);
        }

        public async Task DeleteAsync(long id)
        {
            var entity = await _db.Showtimes.FindAsync(id) ?? throw ShowtimeNotFound();

            if (await _db.Seats.AnyAsync(se => se.ShowtimeId == id && (se.IsReserved || se.ReservationId != null)))
                throw new ConflictException("Suất chiếu đã có vé đặt, không thể xóa.");

            await _seatService.DeleteByShowtimeAsync(id);
            _db.Showtimes.Remove(entity);
            await _db.SaveChangesAsync();
        }

        private async Task<int> GetMovieDurationAsync(long movieId, DateTime showDate)
        {
            var movie = await _db.Movies.AsNoTracking()
                .Where(m => m.id == movieId)
                .Select(m => new { m.endDate, m.duration })
                .FirstOrDefaultAsync()
                ?? throw new NotFoundException("Không tìm thấy phim.");

            if (movie.endDate is { } end && showDate.Date > end.Date)
            {
                throw new BadRequestException(
                    $"Ngày chiếu không được sau ngày kết thúc chiếu của phim ({DateTimeHelper.FormatDate(end)}).");
            }

            return movie.duration;
        }

        private async Task EnsureRoomAvailableAsync(Room room, DateTime showDate, TimeSpan showTime, int durationMinutes, long? excludeId)
        {
            var start = showDate + showTime;
            var end = start.AddMinutes(durationMinutes + CleaningMinutes);

            // Suất chiếu khuya có thể kéo sang ngày hôm sau nên phải xét cả ngày liền trước và liền sau
            var from = showDate.AddDays(-1);
            var to = showDate.AddDays(1);

            var others = await _db.Showtimes.AsNoTracking()
                .Where(s => s.RoomId == room.Id && s.Id != excludeId && s.ShowDate >= from && s.ShowDate <= to)
                .Select(s => new { s.ShowDate, s.ShowTime, s.Movie.title, s.Movie.duration })
                .ToListAsync();

            foreach (var other in others)
            {
                var otherStart = other.ShowDate.Date + other.ShowTime;
                var otherEnd = otherStart.AddMinutes(other.duration + CleaningMinutes);

                if (start < otherEnd && otherStart < end)
                {
                    throw new ConflictException(
                        $"{room.Name} đã có suất chiếu \"{other.title}\" lúc {DateTimeHelper.FormatTime(other.ShowTime)} " +
                        $"ngày {DateTimeHelper.FormatDate(other.ShowDate)}, phòng chỉ trống lại từ {DateTimeHelper.FormatTime(otherEnd.TimeOfDay)} " +
                        $"(đã tính {CleaningMinutes} phút dọn phòng).");
                }
            }
        }

        private static List<Seat> BuildSeats(Room room)
        {
            var seats = new List<Seat>(room.RowCount * room.SeatsPerRow);

            for (var row = 0; row < room.RowCount; row++)
            {
                for (var number = 1; number <= room.SeatsPerRow; number++)
                {
                    seats.Add(new Seat { SeatNumber = $"{(char)('A' + row)}{number}" });
                }
            }

            return seats;
        }

        private static ShowtimeDto MapToDto(Showtime s, bool includeSeats = true) => new()
        {
            Id = s.Id,
            MovieId = s.MovieId,
            RoomId = s.RoomId,
            RoomName = s.Room.Name,
            TheaterId = s.Room.TheaterId,
            ShowDate = s.ShowDate,
            ShowTimeValue = s.ShowTime,
            EndTime = s.Movie is { } movie
                ? DateTimeHelper.FormatTime(TimeSpan.FromMinutes((s.ShowTime.TotalMinutes + movie.duration) % (24 * 60)))
                : null,
            IsPast = s.ShowDate.Date + s.ShowTime < DateTimeHelper.Now,
            Price = s.Price,
            TotalSeats = s.TotalSeats,
            AvailableSeats = s.AvailableSeats,
            Seats = includeSeats
                ? s.Seats.Select(se => new SeatDto
                {
                    Id = se.Id,
                    ShowtimeId = se.ShowtimeId,
                    SeatNumber = se.SeatNumber,
                    IsReserved = se.IsReserved
                }).ToList()
                : null
        };

        private static NotFoundException ShowtimeNotFound() => new("Không tìm thấy suất chiếu.");

        private static NotFoundException RoomNotFound() => new("Không tìm thấy phòng chiếu.");
    }
}
