using System.Linq.Expressions;
using backend.Data;
using backend.DTO.Common;
using backend.DTO.Room;
using backend.Helpers;
using backend.Exceptions;
using backend.Model;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services.Implementations
{
    public class RoomService : IRoomService
    {
        private readonly AppDbContext _db;
        public RoomService(AppDbContext db) => _db = db;

        private static readonly Expression<Func<Room, RoomDto>> ToDto = r => new RoomDto
        {
            Id = r.Id,
            TheaterId = r.TheaterId,
            TheaterName = r.Theater.name,
            Name = r.Name,
            RowCount = r.RowCount,
            SeatsPerRow = r.SeatsPerRow,
            ShowtimeCount = r.Showtimes.Count
        };

        public async Task<IEnumerable<RoomDto>> GetAllAsync(long? theaterId)
        {
            var q = _db.Rooms.AsNoTracking();

            if (theaterId.HasValue)
                q = q.Where(r => r.TheaterId == theaterId.Value);

            return await q
                .OrderBy(r => r.TheaterId)
                .ThenBy(r => r.Name)
                .Select(ToDto)
                .ToListAsync();
        }

        public async Task<PagedResult<RoomDto>> GetPagedAsync(RoomPagedQuery query)
        {
            var q = _db.Rooms.AsNoTracking();

            if (query.TheaterId.HasValue)
                q = q.Where(r => r.TheaterId == query.TheaterId.Value);

            if (query.Keyword is { } kw)
                q = q.Where(r => r.Name.Contains(kw) ||
                                 (r.Theater.name != null && r.Theater.name.Contains(kw)));

            return await q
                .OrderBy(r => r.Theater.name)
                .ThenBy(r => r.Name)
                .Select(ToDto)
                .ToPagedResultAsync(query);
        }

        public async Task<RoomDto> GetByIdAsync(long id)
        {
            return await _db.Rooms.AsNoTracking()
                .Where(r => r.Id == id)
                .Select(ToDto)
                .FirstOrDefaultAsync()
                ?? throw RoomNotFound();
        }

        public async Task<RoomDto> CreateAsync(RoomDto dto)
        {
            var theaterExists = await _db.Theaters.AnyAsync(t => t.id == dto.TheaterId);
            if (!theaterExists)
                throw new NotFoundException("Không tìm thấy rạp.");

            var name = dto.Name!.Trim();
            await EnsureNameAvailableAsync(dto.TheaterId, name, null);

            var entity = new Room
            {
                TheaterId = dto.TheaterId,
                Name = name,
                RowCount = dto.RowCount,
                SeatsPerRow = dto.SeatsPerRow
            };

            _db.Rooms.Add(entity);
            await _db.SaveChangesAsync();

            return await GetByIdAsync(entity.Id);
        }

        public async Task<RoomDto> UpdateAsync(long id, RoomDto dto)
        {
            var existing = await _db.Rooms.FindAsync(id) ?? throw RoomNotFound();

            var name = dto.Name!.Trim();
            await EnsureNameAvailableAsync(existing.TheaterId, name, id);

            existing.Name = name;
            existing.RowCount = dto.RowCount;
            existing.SeatsPerRow = dto.SeatsPerRow;

            await _db.SaveChangesAsync();

            return await GetByIdAsync(id);
        }

        public async Task DeleteAsync(long id)
        {
            var existing = await _db.Rooms.FindAsync(id) ?? throw RoomNotFound();

            var hasShowtimes = await _db.Showtimes.AnyAsync(s => s.RoomId == id);
            if (hasShowtimes)
                throw new ConflictException("Phòng chiếu đang có suất chiếu, không thể xóa.");

            _db.Rooms.Remove(existing);
            await _db.SaveChangesAsync();
        }

        private async Task EnsureNameAvailableAsync(long theaterId, string name, long? excludeId)
        {
            var taken = await _db.Rooms.AnyAsync(r =>
                r.TheaterId == theaterId && r.Name == name && r.Id != excludeId);

            if (taken)
                throw new ConflictException($"Rạp đã có phòng chiếu tên \"{name}\".");
        }

        private static NotFoundException RoomNotFound() => new("Không tìm thấy phòng chiếu.");
    }
}
