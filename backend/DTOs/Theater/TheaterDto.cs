using System.ComponentModel.DataAnnotations;

namespace backend.DTO.Theater
{
    public class TheaterDto
    {
        public long Id { get; set; }

        [Required(ErrorMessage = "Vui lòng nhập tên rạp.")]
        public string? Name { get; set; }

        public string? Location { get; set; }

        public int RoomCount { get; set; }

        public int Capacity { get; set; }
    }
}
