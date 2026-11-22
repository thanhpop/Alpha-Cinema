using backend.DTO.Common;

namespace backend.DTO.Room
{
    public class RoomPagedQuery : PagedQuery
    {
        public long? TheaterId { get; set; }
    }
}
