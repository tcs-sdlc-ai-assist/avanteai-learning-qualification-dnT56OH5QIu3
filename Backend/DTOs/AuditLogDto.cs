namespace Backend.DTOs;

public class AuditLogResponseDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public required string UserName { get; set; }
    public required string Action { get; set; }
    public required string Entity { get; set; }
    public int? EntityId { get; set; }
    public DateTime Timestamp { get; set; }
    public string? Details { get; set; }
}

public class LogFilterDto
{
    public int? UserId { get; set; }
    public string? Action { get; set; }
    public string? Entity { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
