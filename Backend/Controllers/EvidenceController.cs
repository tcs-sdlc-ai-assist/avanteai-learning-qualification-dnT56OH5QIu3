using System.Security.Claims;
using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EvidenceController : ControllerBase
{
    private readonly IEvidenceService _evidenceService;
    private readonly IValidationService _validationService;

    public EvidenceController(IEvidenceService evidenceService, IValidationService validationService)
    {
        _evidenceService = evidenceService;
        _validationService = validationService;
    }

    [HttpPost("preview")]
    public async Task<IActionResult> Preview(IFormFile file)
    {
        var result = await _evidenceService.PreviewAsync(file);
        return Ok(result);
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload(IFormFile file, [FromForm] int programId)
    {
        var userId = GetCurrentUserId();
        var result = await _evidenceService.UploadAsync(file, programId, userId);
        return Ok(result);
    }

    [HttpPost("validate")]
    public async Task<IActionResult> Validate([FromBody] EvidenceValidateRequestDto dto)
    {
        var result = await _validationService.ValidateAsync(dto.ProgramId);
        return Ok(result);
    }

    private int GetCurrentUserId()
    {
        return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
    }
}
