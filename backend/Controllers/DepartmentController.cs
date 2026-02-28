using Microsoft.AspNetCore.Mvc;
using VmsBackend.Interfaces;
using VmsBackend.Models.Responses;

namespace VmsBackend.Controllers;

[ApiController]
[Route("api/department")]
public class DepartmentController(IDepartmentService service, ILogger<DepartmentController> logger)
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
            logger.LogError(ex, "Error fetching departments");
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message, "Terjadi kesalahan pada server"));
        }
    }
}
