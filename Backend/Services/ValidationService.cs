using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Models;

namespace Backend.Services;

public interface IValidationService
{
    Task<ValidationResultDto> ValidateAsync(int programId);
}

public class ValidationService : IValidationService
{
    private readonly AppDbContext _context;

    public ValidationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ValidationResultDto> ValidateAsync(int programId)
    {
        var unvalidated = await _context.Evidences
            .Where(e => e.ProgramId == programId && !e.Validated)
            .ToListAsync();

        var random = new Random();
        var results = new List<ValidationResultItemDto>();
        var exceptionCount = 0;

        foreach (var evidence in unvalidated)
        {
            var confidence = AssignConfidence(random);
            evidence.Validated = true;
            evidence.Confidence = confidence;

            var isException = confidence == "Low";

            if (isException)
            {
                var exceptionRecord = new ExceptionRecord
                {
                    EvidenceId = evidence.Id,
                    Status = ExceptionStatus.Pending,
                    Confidence = "Low",
                    Reason = "Low confidence score - manual review required",
                    SLADeadline = DateTime.UtcNow.AddHours(48)
                };

                _context.ExceptionRecords.Add(exceptionRecord);
                exceptionCount++;
            }

            results.Add(new ValidationResultItemDto
            {
                EvidenceId = evidence.Id,
                EmployeeId = evidence.EmployeeId,
                Course = evidence.Course,
                Confidence = confidence,
                IsException = isException
            });
        }

        await _context.SaveChangesAsync();

        return new ValidationResultDto
        {
            ValidatedCount = unvalidated.Count,
            ExceptionCount = exceptionCount,
            Results = results
        };
    }

    private static string AssignConfidence(Random random)
    {
        var roll = random.NextDouble();

        if (roll < 0.60)
        {
            return "High";
        }

        if (roll < 0.85)
        {
            return "Medium";
        }

        return "Low";
    }
}
