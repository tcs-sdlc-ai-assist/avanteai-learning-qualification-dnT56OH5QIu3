using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Backend.Services.Parsers;

namespace Backend.Services;

public interface IEvidenceService
{
    Task<EvidencePreviewResponseDto> PreviewAsync(IFormFile file);
    Task<EvidenceUploadResultDto> UploadAsync(IFormFile file, int programId, int uploadedBy);
}

public class EvidenceService : IEvidenceService
{
    private readonly AppDbContext _context;
    private readonly EvidenceParserFactory _parserFactory;

    public EvidenceService(AppDbContext context, EvidenceParserFactory parserFactory)
    {
        _context = context;
        _parserFactory = parserFactory;
    }

    public async Task<EvidencePreviewResponseDto> PreviewAsync(IFormFile file)
    {
        var parser = _parserFactory.GetParser(file.FileName);

        using var stream = file.OpenReadStream();
        var rows = await parser.ParseAsync(stream);

        return new EvidencePreviewResponseDto
        {
            Rows = rows,
            TotalRows = rows.Count
        };
    }

    public async Task<EvidenceUploadResultDto> UploadAsync(IFormFile file, int programId, int uploadedBy)
    {
        var parser = _parserFactory.GetParser(file.FileName);

        using var stream = file.OpenReadStream();
        var rows = await parser.ParseAsync(stream);

        var storedCount = 0;
        var duplicateCount = 0;
        var duplicates = new List<EvidencePreviewRowDto>();

        foreach (var row in rows)
        {
            var exists = await _context.Evidences.AnyAsync(e =>
                e.EmployeeId == row.EmployeeId &&
                e.Course == row.Course &&
                e.CompletionDate == row.CompletionDate &&
                e.ProgramId == programId);

            if (exists)
            {
                duplicateCount++;
                duplicates.Add(row);
                continue;
            }

            var evidence = new Evidence
            {
                EmployeeId = row.EmployeeId,
                CompletionDate = row.CompletionDate,
                Course = row.Course,
                ProgramId = programId,
                UploadedBy = uploadedBy,
                UploadTimestamp = DateTime.UtcNow,
                Validated = false
            };

            _context.Evidences.Add(evidence);

            try
            {
                await _context.SaveChangesAsync();
                storedCount++;
            }
            catch (DbUpdateException)
            {
                _context.Entry(evidence).State = EntityState.Detached;
                duplicateCount++;
                duplicates.Add(row);
            }
        }

        return new EvidenceUploadResultDto
        {
            StoredCount = storedCount,
            DuplicateCount = duplicateCount,
            Duplicates = duplicates,
            Status = duplicateCount > 0 ? "CompletedWithDuplicates" : "Completed"
        };
    }
}
