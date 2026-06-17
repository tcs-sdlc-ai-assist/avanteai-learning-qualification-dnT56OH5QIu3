using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Exceptions;
using Backend.Models;

namespace Backend.Services;

public interface IExceptionService
{
    Task<PaginatedResponseDto<ExceptionResponseDto>> GetPendingAsync(int page, int pageSize);
    Task<ActionResultDto> ApproveAsync(int id, int reviewerId);
    Task<ActionResultDto> OverrideAsync(int id, int reviewerId, string justification);
    Task<ActionResultDto> RejectAsync(int id, int reviewerId);
}

public class ExceptionService : IExceptionService
{
    private readonly AppDbContext _context;

    public ExceptionService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PaginatedResponseDto<ExceptionResponseDto>> GetPendingAsync(int page, int pageSize)
    {
        var query = _context.ExceptionRecords
            .AsNoTracking()
            .Where(er => er.Status == ExceptionStatus.Pending)
            .Include(er => er.Evidence)
            .Include(er => er.Reviewer)
            .OrderBy(er => er.SLADeadline);

        var total = await query.CountAsync();

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();

        return new PaginatedResponseDto<ExceptionResponseDto>
        {
            Items = dtos,
            Total = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ActionResultDto> ApproveAsync(int id, int reviewerId)
    {
        var record = await FindPendingRecordAsync(id);

        record.Status = ExceptionStatus.Approved;
        record.ReviewerId = reviewerId;
        record.DecisionTimestamp = DateTime.UtcNow;

        await SaveWithConcurrencyHandlingAsync();

        return new ActionResultDto
        {
            Id = record.Id,
            Status = record.Status,
            Message = "Exception approved successfully."
        };
    }

    public async Task<ActionResultDto> OverrideAsync(int id, int reviewerId, string justification)
    {
        if (string.IsNullOrWhiteSpace(justification))
        {
            throw new ExceptionWorkflowException("Justification is required for an override.");
        }

        var record = await FindPendingRecordAsync(id);

        record.Status = ExceptionStatus.Overridden;
        record.ReviewerId = reviewerId;
        record.DecisionTimestamp = DateTime.UtcNow;
        record.JustificationText = justification;

        await SaveWithConcurrencyHandlingAsync();

        return new ActionResultDto
        {
            Id = record.Id,
            Status = record.Status,
            Message = "Exception overridden successfully."
        };
    }

    public async Task<ActionResultDto> RejectAsync(int id, int reviewerId)
    {
        var record = await FindPendingRecordAsync(id);

        record.Status = ExceptionStatus.Rejected;
        record.ReviewerId = reviewerId;
        record.DecisionTimestamp = DateTime.UtcNow;

        await SaveWithConcurrencyHandlingAsync();

        return new ActionResultDto
        {
            Id = record.Id,
            Status = record.Status,
            Message = "Exception rejected successfully."
        };
    }

    private async Task<ExceptionRecord> FindPendingRecordAsync(int id)
    {
        var record = await _context.ExceptionRecords.FindAsync(id);

        if (record is null)
        {
            throw new NotFoundException($"ExceptionRecord with id {id} was not found.");
        }

        if (record.Status != ExceptionStatus.Pending)
        {
            throw new ExceptionWorkflowException($"ExceptionRecord {id} is not in Pending status. Current status: {record.Status}.");
        }

        return record;
    }

    private async Task SaveWithConcurrencyHandlingAsync()
    {
        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConflictException("The record was modified by another user. Please refresh and try again.", ex);
        }
    }

    private static ExceptionResponseDto MapToDto(ExceptionRecord record)
    {
        return new ExceptionResponseDto
        {
            Id = record.Id,
            EvidenceId = record.EvidenceId,
            EmployeeId = record.Evidence?.EmployeeId ?? string.Empty,
            Course = record.Evidence?.Course ?? string.Empty,
            Status = record.Status,
            Confidence = record.Confidence,
            Reason = record.Reason,
            ReviewerId = record.ReviewerId,
            ReviewerName = record.Reviewer?.FullName,
            JustificationText = record.JustificationText,
            SLADeadline = record.SLADeadline,
            DecisionTimestamp = record.DecisionTimestamp
        };
    }
}
