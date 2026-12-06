using backend.DTO.Common;

namespace backend.DTO.Showtime
{
    public class ShowtimePagedQuery : PagedQuery
    {
        public long? TheaterId { get; set; }

        public long? RoomId { get; set; }

        public long? MovieId { get; set; }

        public DateTime? Date { get; set; }

        // "upcoming" | "past"; bỏ trống = tất cả
        public string? Status { get; set; }
    }
}
