using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Model
{
    [Table("room")]
    public class Room
    {
        [Key]
        [Column("id")]
        public long Id { get; set; }

        [Column("theater_id")]
        public long TheaterId { get; set; }

        [Column("name")]
        [MaxLength(100)]
        public string Name { get; set; } = null!;

        [Column("row_count")]
        public int RowCount { get; set; }

        [Column("seats_per_row")]
        public int SeatsPerRow { get; set; }

        public Theater Theater { get; set; } = null!;

        public ICollection<Showtime> Showtimes { get; set; } = new List<Showtime>();
    }
}
