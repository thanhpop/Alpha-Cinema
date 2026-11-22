using System.Linq.Expressions;
using backend.DTO.Common;
using backend.Helpers;
using backend.Data;
using backend.DTO.Theater;
using backend.Exceptions;
using backend.Model;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services.Implementations
{
    public class TheaterService : ITheaterService
    {
        private readonly AppDbContext _db;
        public TheaterService(AppDbContext db) => _db = db;

        private static readonly Expression<Func<Theater, TheaterDto>> ToDto = t => new TheaterDto
        {
            Id = t.id,
            Name = t.name,
            Location = t.location,
            RoomCount = t.Rooms.Count,
            Capacity = t.Rooms.Sum(r => r.RowCount * r.SeatsPerRow)
        };

        public async Task<IEnumerable<TheaterDto>> GetAllAsync()
        {
            return await _db.Theaters.AsNoTracking().Select(ToDto).ToListAsync();
        }

        public async Task<PagedResult<TheaterDto>> GetPagedAsync(PagedQuery query)
        {
            var q = _db.Theaters.AsNoTracking();

            if (query.Keyword is { } kw)
                q = q.Where(t => (t.name != null && t.name.Contains(kw)) ||
                                 (t.location != null && t.location.Contains(kw)));

            return await q.OrderByDescending(t => t.id).Select(ToDto).ToPagedResultAsync(query);
        }

        public async Task<TheaterDto> GetByIdAsync(long id)
        {
            return await _db.Theaters.AsNoTracking()
                .Where(t => t.id == id)
                .Select(ToDto)
                .FirstOrDefaultAsync()
                ?? throw TheaterNotFound();
        }

        public async Task<IEnumerable<TheaterDto>> GetByLocationAsync(string location)
        {
            if (string.IsNullOrWhiteSpace(location))
                return Enumerable.Empty<TheaterDto>();

            var q = location.Trim().ToLowerInvariant();

            return await _db.Theaters
                .AsNoTracking()
                .Where(t => !string.IsNullOrEmpty(t.location) &&
                            t.location.ToLower().Contains(q))
                .Select(ToDto)
                .ToListAsync();
        }

        public async Task<TheaterDto> CreateAsync(TheaterDto dto)
        {
            var entity = new Theater
            {
                name = dto.Name,
                location = dto.Location
            };

            _db.Theaters.Add(entity);
            await _db.SaveChangesAsync();

            return await GetByIdAsync(entity.id);
        }

        public async Task<TheaterDto> UpdateAsync(long id, TheaterDto dto)
        {
            var existing = await _db.Theaters.FindAsync(id) ?? throw TheaterNotFound();

            existing.name = dto.Name;
            existing.location = dto.Location;

            await _db.SaveChangesAsync();
            return await GetByIdAsync(id);
        }

        public async Task DeleteAsync(long id)
        {
            var existing = await _db.Theaters.FindAsync(id) ?? throw TheaterNotFound();

            _db.Theaters.Remove(existing);
            await _db.SaveChangesAsync();
        }

        private static NotFoundException TheaterNotFound() => new("Không tìm thấy rạp.");
    }
}
