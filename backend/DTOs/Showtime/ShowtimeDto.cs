using backend.DTO.Seat;
using backend.Helpers;
using backend.Helpers.Json;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace backend.DTO.Showtime
{
    public class ShowtimeDto
    {
        private string? _showTime;

        public long Id { get; set; }

        [Required(ErrorMessage = "Vui lòng chọn phim.")]
        public long MovieId { get; set; }

        [Range(1, long.MaxValue, ErrorMessage = "Vui lòng chọn phòng chiếu.")]
        public long RoomId { get; set; }

        public string? RoomName { get; set; }

        public long TheaterId { get; set; }

        [JsonConverter(typeof(VnDateJsonConverter))]
        public DateTime ShowDate { get; set; }

        public string ShowDateIso => DateTimeHelper.FormatIsoDate(ShowDate);

        [JsonIgnore]
        public TimeSpan? ShowTimeValue { get; set; }


        public string ShowTime
        {
            get => _showTime
                   ?? (ShowTimeValue.HasValue ? DateTimeHelper.FormatTime(ShowTimeValue.Value) : string.Empty);
            set => _showTime = value;
        }

        public string ShowDateTimeText => $"{DateTimeHelper.FormatDate(ShowDate)} {ShowTime}".TrimEnd();

        // Giờ hết phim (chưa tính thời gian dọn phòng)
        public string? EndTime { get; set; }

        public bool IsPast { get; set; }

        [Range(1, double.MaxValue, ErrorMessage = "Giá vé phải lớn hơn 0.")]
        public decimal Price { get; set; }

        public int TotalSeats { get; set; }

        public int AvailableSeats { get; set; }

        public List<SeatDto>? Seats { get; set; }
    }
}
