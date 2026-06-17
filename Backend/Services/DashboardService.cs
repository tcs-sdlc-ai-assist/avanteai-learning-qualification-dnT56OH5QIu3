using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Backend.Services;

public interface IDashboardService
{
    Task<DashboardAnalyticsDto> GetAnalyticsAsync(string? role);
}

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;
    private readonly IMemoryCache _cache;

    public DashboardService(AppDbContext context, IMemoryCache cache)
    {
        _context = context;
        _cache = cache;
    }

    public async Task<DashboardAnalyticsDto> GetAnalyticsAsync(string? role)
    {
        var cacheKey = $"dashboard_{role}";

        if (_cache.TryGetValue(cacheKey, out DashboardAnalyticsDto? cached) && cached is not null)
        {
            return cached;
        }

        var now = DateTime.UtcNow;

        var totalEvidence = await _context.Evidences
            .AsNoTracking()
            .CountAsync();

        var validatedCount = await _context.Evidences
            .AsNoTracking()
            .CountAsync(e => e.Validated);

        var compliancePercent = totalEvidence > 0
            ? (double)validatedCount / totalEvidence * 100.0
            : 0.0;

        var overdueCount = await _context.Evidences
            .AsNoTracking()
            .Include(e => e.Program)
            .CountAsync(e => !e.Validated && e.Program.DueDate < now);

        var pendingExceptions = await _context.ExceptionRecords
            .AsNoTracking()
            .CountAsync(er => er.Status == ExceptionStatus.Pending);

        var slaBreachedCount = await _context.ExceptionRecords
            .AsNoTracking()
            .CountAsync(er => er.Status == ExceptionStatus.Pending && er.SLADeadline < now);

        var exceptionTrends = await _context.ExceptionRecords
            .AsNoTracking()
            .GroupBy(er => er.Status)
            .Select(g => new ExceptionTrendDto
            {
                Status = g.Key.ToString(),
                Count = g.Count()
            })
            .ToListAsync();

        var recentActivity = await _context.AuditLogs
            .AsNoTracking()
            .Include(a => a.User)
            .OrderByDescending(a => a.Timestamp)
            .Take(10)
            .Select(a => new RecentActivityDto
            {
                Action = a.Action,
                Entity = a.Entity,
                UserName = a.User.FullName,
                Timestamp = a.Timestamp
            })
            .ToListAsync();

        var result = new DashboardAnalyticsDto
        {
            CompliancePercent = Math.Round(compliancePercent, 2),
            TotalEvidence = totalEvidence,
            ValidatedCount = validatedCount,
            OverdueCount = overdueCount,
            PendingExceptions = pendingExceptions,
            SLABreachedCount = slaBreachedCount,
            ExceptionTrends = exceptionTrends,
            RecentActivity = recentActivity
        };

        var cacheOptions = new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
        };

        _cache.Set(cacheKey, result, cacheOptions);

        return result;
    }
}
