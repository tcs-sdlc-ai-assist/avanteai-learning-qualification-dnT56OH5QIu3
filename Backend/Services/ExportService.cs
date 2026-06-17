using System.Globalization;
using System.Text.Json;
using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using CsvHelper;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public interface IExportService
{
    Task<(byte[] Content, string ContentType, string FileName)> GenerateExportAsync(ExportRequestDto request);
}

public class ExportService : IExportService
{
    private readonly AppDbContext _context;

    public ExportService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(byte[] Content, string ContentType, string FileName)> GenerateExportAsync(ExportRequestDto request)
    {
        var entity = (request.Entity ?? "evidence").ToLowerInvariant();
        var format = request.Format.ToLowerInvariant();
        var timestamp = DateTime.UtcNow.ToString("yyyyMMdd_HHmmss", CultureInfo.InvariantCulture);
        var fileName = $"{entity}_export_{timestamp}.{format}";

        byte[] content;
        string contentType;

        switch (entity)
        {
            case "evidence":
            {
                var data = await QueryEvidenceAsync(request.From, request.To);
                (content, contentType) = format == "csv"
                    ? GenerateCsv(data)
                    : GenerateJson(data);
                break;
            }
            case "exceptions":
            {
                var data = await QueryExceptionsAsync(request.From, request.To);
                (content, contentType) = format == "csv"
                    ? GenerateCsv(data)
                    : GenerateJson(data);
                break;
            }
            case "auditlogs":
            {
                var data = await QueryAuditLogsAsync(request.From, request.To);
                (content, contentType) = format == "csv"
                    ? GenerateCsv(data)
                    : GenerateJson(data);
                break;
            }
            default:
                throw new ArgumentException($"Unsupported export entity: {entity}");
        }

        return (content, contentType, fileName);
    }

    private async Task<List<EvidenceExportRow>> QueryEvidenceAsync(DateTime? from, DateTime? to)
    {
        var query = _context.Evidences
            .AsNoTracking()
            .Include(e => e.Program)
            .AsQueryable();

        if (from.HasValue)
        {
            query = query.Where(e => e.UploadTimestamp >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(e => e.UploadTimestamp <= to.Value);
        }

        return await query
            .OrderByDescending(e => e.UploadTimestamp)
            .Select(e => new EvidenceExportRow
            {
                Id = e.Id,
                EmployeeId = e.EmployeeId,
                Course = e.Course,
                CompletionDate = e.CompletionDate,
                ProgramName = e.Program.Name,
                UploadTimestamp = e.UploadTimestamp,
                Validated = e.Validated,
                Confidence = e.Confidence
            })
            .ToListAsync();
    }

    private async Task<List<ExceptionExportRow>> QueryExceptionsAsync(DateTime? from, DateTime? to)
    {
        var query = _context.ExceptionRecords
            .AsNoTracking()
            .Include(er => er.Evidence)
            .AsQueryable();

        if (from.HasValue)
        {
            query = query.Where(er => er.SLADeadline >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(er => er.SLADeadline <= to.Value);
        }

        return await query
            .OrderByDescending(er => er.SLADeadline)
            .Select(er => new ExceptionExportRow
            {
                Id = er.Id,
                EvidenceId = er.EvidenceId,
                Status = er.Status.ToString(),
                Confidence = er.Confidence,
                Reason = er.Reason,
                SLADeadline = er.SLADeadline,
                DecisionTimestamp = er.DecisionTimestamp,
                JustificationText = er.JustificationText
            })
            .ToListAsync();
    }

    private async Task<List<AuditLogExportRow>> QueryAuditLogsAsync(DateTime? from, DateTime? to)
    {
        var query = _context.AuditLogs
            .AsNoTracking()
            .Include(a => a.User)
            .AsQueryable();

        if (from.HasValue)
        {
            query = query.Where(a => a.Timestamp >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(a => a.Timestamp <= to.Value);
        }

        return await query
            .OrderByDescending(a => a.Timestamp)
            .Select(a => new AuditLogExportRow
            {
                Id = a.Id,
                UserId = a.UserId,
                UserName = a.User.FullName,
                Action = a.Action,
                Entity = a.Entity,
                EntityId = a.EntityId,
                Timestamp = a.Timestamp,
                Details = a.Details
            })
            .ToListAsync();
    }

    private static (byte[] Content, string ContentType) GenerateCsv<T>(List<T> records)
    {
        using var memoryStream = new MemoryStream();
        using (var writer = new StreamWriter(memoryStream, leaveOpen: true))
        using (var csv = new CsvWriter(writer, CultureInfo.InvariantCulture))
        {
            csv.WriteRecords(records);
        }

        return (memoryStream.ToArray(), "text/csv");
    }

    private static (byte[] Content, string ContentType) GenerateJson<T>(List<T> records)
    {
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        };

        var bytes = JsonSerializer.SerializeToUtf8Bytes(records, options);
        return (bytes, "application/json");
    }
}

internal sealed class EvidenceExportRow
{
    public int Id { get; set; }
    public string EmployeeId { get; set; } = string.Empty;
    public string Course { get; set; } = string.Empty;
    public DateTime CompletionDate { get; set; }
    public string ProgramName { get; set; } = string.Empty;
    public DateTime UploadTimestamp { get; set; }
    public bool Validated { get; set; }
    public string? Confidence { get; set; }
}

internal sealed class ExceptionExportRow
{
    public int Id { get; set; }
    public int EvidenceId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string Confidence { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public DateTime SLADeadline { get; set; }
    public DateTime? DecisionTimestamp { get; set; }
    public string? JustificationText { get; set; }
}

internal sealed class AuditLogExportRow
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string Entity { get; set; } = string.Empty;
    public int? EntityId { get; set; }
    public DateTime Timestamp { get; set; }
    public string? Details { get; set; }
}
