using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;
using VmsBackend.Interfaces;
using VmsBackend.Models.Requests;
using VmsBackend.Models.Responses;

namespace VmsBackend.Controllers;

[ApiController]
[Route("api")]
public class RequestVisitController(
    IRequestVisitService service,
    ILogger<RequestVisitController> logger) : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    // POST /api/request-visit
    [HttpPost("request-visit")]
    public async Task<IActionResult> Create([FromBody] CreateRequestVisitRequest request)
    {
        try
        {
            var result = await service.CreateAsync(request);
            return StatusCode(201, ApiResponse<CreateRequestVisitResponse>.Ok(result,
                "Request visit berhasil ditambahkan"));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error creating request visit");
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }

    // POST /api/request-visit-paginated
    [HttpPost("request-visit-paginated")]
    public async Task<IActionResult> GetPaginated([FromBody] PaginatedRequestVisitRequest request)
    {
        try
        {
            var result = await service.GetPaginatedAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching paginated request visit");
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }

    // GET /api/request-visit-paginated/stream  (SSE)
    [HttpGet("request-visit-paginated/stream")]
    public async Task StreamPaginated([FromQuery] PaginatedRequestVisitRequest request)
    {
        Response.Headers.Append("Content-Type", "text/event-stream");
        Response.Headers.Append("Cache-Control", "no-cache");
        Response.Headers.Append("Connection", "keep-alive");

        var ct = HttpContext.RequestAborted;

        async Task SendData()
        {
            try
            {
                var data = await service.GetPaginatedRawAsync(request);
                var json = JsonSerializer.Serialize(data, JsonOptions);
                var message = $"data: {json}\n\n";
                await Response.Body.WriteAsync(Encoding.UTF8.GetBytes(message), ct);
                await Response.Body.FlushAsync(ct);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "SSE fetch error");
                var errMsg = $"event: error\ndata: {{\"message\":\"error\"}}\n\n";
                await Response.Body.WriteAsync(Encoding.UTF8.GetBytes(errMsg), ct);
                await Response.Body.FlushAsync(ct);
            }
        }

        await SendData();

        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(5));
        try
        {
            while (await timer.WaitForNextTickAsync(ct))
                await SendData();
        }
        catch (OperationCanceledException)
        {
            logger.LogInformation("SSE stream closed by client");
        }
    }

    // GET /api/request-visit/by-id/:id
    [HttpGet("request-visit/by-id/{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        try
        {
            var data = await service.GetByIdAsync(id);
            if (data is null)
                return NotFound(ApiResponse<object>.Fail("Data tidak ditemukan"));

            return Ok(ApiResponse<object>.Ok(data));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching request visit by ID: {Id}", id);
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }

    // PUT /api/request-visit/update-date
    [HttpPut("request-visit/update-date")]
    public async Task<IActionResult> UpdateDate(
        [FromQuery] string id,
        [FromQuery] string type,
        [FromQuery] string security,
        IFormFile? photo)
    {
        if (string.IsNullOrEmpty(id) || string.IsNullOrEmpty(type) || string.IsNullOrEmpty(security))
            return BadRequest(ApiResponse<object>.Fail("Parameter 'id', 'type', dan 'security' wajib diisi"));

        if (photo is null)
            return BadRequest(ApiResponse<object>.Fail("File foto wajib dikirim"));

        if (!photo.ContentType.StartsWith("image/"))
            return BadRequest(ApiResponse<object>.Fail("File harus berupa gambar"));

        try
        {
            // Simpan file foto ke folder data/img
            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "data", "img");
            Directory.CreateDirectory(uploadDir);

            var filename = $"{id}_{type}_{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}.png";
            var filePath = Path.Combine(uploadDir, filename);

            await using (var stream = new FileStream(filePath, FileMode.Create))
                await photo.CopyToAsync(stream);

            var photoPath = $"data/img/{filename}";
            var result = await service.UpdateCheckInOutAsync(id, type, security, photoPath);

            var message = type == "in"
                ? $"Check in berhasil! Foto tersimpan oleh {security}"
                : $"Check out berhasil! Foto tersimpan dan barcode dihapus oleh {security}";

            return Ok(ApiResponse<CheckInOutResponse>.Ok(result, message));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ApiResponse<object>.Fail(ex.Message));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error updating check in/out for ID: {Id}", id);
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }
}
