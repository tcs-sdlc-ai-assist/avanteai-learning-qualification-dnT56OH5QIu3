using System.Security.Claims;
using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExceptionsController : ControllerBase
{
    private readonly IExceptionService _exceptionService;

    public ExceptionsController(IExceptionService exceptionService)
    {
        _exceptionService = exceptionService;
    }

    [HttpGet("queue")]
    public async Task<IActionResult> GetQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _exceptionService.GetPendingAsync(page, pageSize);
        return Ok(result);
    }

    [HttpPut("{id}/approve")]
    public async Task<IActionResult> Approve(int id)
    {
        var reviewerId = GetCurrentUserId();
        var result = await _exceptionService.ApproveAsync(id, reviewerId);
        return Ok(result);
    }

    [HttpPut("{id}/override")]
    public async Task<IActionResult> Override(int id, [FromBody] OverrideRequestDto dto)
    {
        var reviewerId = GetCurrentUserId();
        var result = await _exceptionService.OverrideAsync(id, reviewerId, dto.JustificationText);
        return Ok(result);
    }

    [HttpPut("{id}/reject")]
    public async Task<IActionResult> Reject(int id)
    {
        var reviewerId = GetCurrentUserId();
        var result = await _exceptionService.RejectAsync(id, reviewerId);
        return Ok(result);
    }

    private int GetCurrentUserId()
    {
        return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
    }
}
