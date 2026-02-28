using Microsoft.AspNetCore.Mvc;
using VmsBackend.Interfaces;
using VmsBackend.Models.Requests;
using VmsBackend.Models.Responses;

namespace VmsBackend.Controllers;

[ApiController]
[Route("api/send-visitor-wa")]
public class WhatsAppController(IWhatsAppService service, ILogger<WhatsAppController> logger)
    : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> SendVisitorWhatsApp([FromBody] SendWhatsAppRequest request)
    {
        if (string.IsNullOrEmpty(request.Id))
            return BadRequest(ApiResponse<object>.Fail("Missing required field: id"));

        if (string.IsNullOrEmpty(request.NoTelpVisitor))
            return BadRequest(ApiResponse<object>.Fail("Missing required field: no_telp_visitor"));

        try
        {
            var result = await service.SendVisitorNotificationAsync(request);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ApiResponse<object>.Fail(ex.Message));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error sending WhatsApp for visitor: {Id}", request.Id);
            return StatusCode(500, ApiResponse<object>.Fail(ex.Message));
        }
    }
}
