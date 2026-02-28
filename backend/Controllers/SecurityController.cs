using Microsoft.AspNetCore.Mvc;
using VmsBackend.Interfaces;
using VmsBackend.Models.Responses;

namespace VmsBackend.Controllers;

[ApiController]
[Route("api/security")]
public class SecurityController(ISecurityService service, ILogger<SecurityController> logger)
    : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var data = await service.GetAllAsync();
            return Ok(ApiResponse<object>.Ok(data));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching security records");
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }
}
