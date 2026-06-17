namespace Backend.DTOs;

public class DashboardAnalyticsDto
{
    public double CompliancePercent { get; set; }
    public int TotalEvidence { get; set; }
    public int ValidatedCount { get; set; }
    public int OverdueCount { get; set; }
    public int PendingExceptions { get; set; }
    public int SLABreachedCount { get; set; }
    public List<ExceptionTrendDto> ExceptionTrends { get; set; } = new();
    public List<RecentActivityDto> RecentActivity { get; set; } = new();
}

public class ExceptionTrendDto
{
    public required string Status { get; set; }
    public int Count { get; set; }
}

public class RecentActivityDto
{
    public required string Action { get; set; }
    public required string Entity { get; set; }
    public required string UserName { get; set; }
    public DateTime Timestamp { get; set; }
}
