using backend.DTO.Common;
using backend.DTO.Room;
using backend.Helpers;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Authorize(Roles = "ADMIN")]
    [ApiController]
    [Route("api/[controller]")]
    public class RoomsController : ControllerBase
    {
        private readonly IRoomService _service;

        public RoomsController(IRoomService service) => _service = service;

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] long? theaterId)
        {
            var data = await _service.GetAllAsync(theaterId);
            return Ok(ApiResponse<IEnumerable<RoomDto>>.Success(data));
        }

        [HttpGet("paged")]
        public async Task<IActionResult> GetPaged([FromQuery] RoomPagedQuery query)
        {
            var data = await _service.GetPagedAsync(query);
            return Ok(ApiResponse<PagedResult<RoomDto>>.Success(data));
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> Get(long id)
        {
            var item = await _service.GetByIdAsync(id);
            return Ok(ApiResponse<RoomDto>.Success(item));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] RoomDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(Get),
                new { id = created.Id },
                ApiResponse<RoomDto>.Success(created, "Created", 201));
        }

        [HttpPut("{id:long}")]
        public async Task<IActionResult> Update(long id, [FromBody] RoomDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            return Ok(ApiResponse<RoomDto>.Success(updated, "Updated successfully"));
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(long id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
