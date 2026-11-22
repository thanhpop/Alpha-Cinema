using System.ComponentModel.DataAnnotations;

namespace backend.DTO.Room
{
    public class RoomDto
    {
        public const int MaxRows = 26;
        public const int MaxSeatsPerRow = 30;

        public long Id { get; set; }

        [Range(1, long.MaxValue, ErrorMessage = "Vui lòng chọn rạp.")]
        public long TheaterId { get; set; }

        public string? TheaterName { get; set; }

        [Required(ErrorMessage = "Vui lòng nhập tên phòng chiếu.")]
        [MaxLength(100, ErrorMessage = "Tên phòng chiếu tối đa 100 ký tự.")]
        public string? Name { get; set; }

        [Range(1, MaxRows, ErrorMessage = "Số hàng ghế phải từ 1 đến 26.")]
        public int RowCount { get; set; }

        [Range(1, MaxSeatsPerRow, ErrorMessage = "Số ghế mỗi hàng phải từ 1 đến 30.")]
        public int SeatsPerRow { get; set; }

        public int TotalSeats => RowCount * SeatsPerRow;

        public int ShowtimeCount { get; set; }
    }
}
