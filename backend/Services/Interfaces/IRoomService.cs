using backend.DTO.Common;
using backend.DTO.Room;

namespace backend.Services.Interfaces
{
    public interface IRoomService
    {
        Task<IEnumerable<RoomDto>> GetAllAsync(long? theaterId);
        Task<PagedResult<RoomDto>> GetPagedAsync(RoomPagedQuery query);
        Task<RoomDto> GetByIdAsync(long id);
        Task<RoomDto> CreateAsync(RoomDto dto);
        Task<RoomDto> UpdateAsync(long id, RoomDto dto);
        Task DeleteAsync(long id);
    }
}
