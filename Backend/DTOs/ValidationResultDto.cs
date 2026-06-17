namespace Backend.DTOs;

public class ValidationResultItemDto
{
    public int EvidenceId { get; set; }
    public required string EmployeeId { get; set; }
    public required string Course { get; set; }
    public required string Confidence { get; set; }
    public bool IsException { get; set; }
}

public class ValidationResultDto
{
    public int ValidatedCount { get; set; }
    public int ExceptionCount { get; set; }
    public List<ValidationResultItemDto> Results { get; set; } = new();
}
