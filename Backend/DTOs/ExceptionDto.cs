using Backend.Models;

namespace Backend.DTOs;

public class ExceptionResponseDto
{
    public int Id { get; set; }
    public int EvidenceId { get; set; }
    public required string EmployeeId { get; set; }
    public required string Course { get; set; }
    public ExceptionStatus Status { get; set; }
    public required string Confidence { get; set; }
    public required string Reason { get; set; }
    public int? ReviewerId { get; set; }
    public string? ReviewerName { get; set; }
    public string? JustificationText { get; set; }
    public DateTime SLADeadline { get; set; }
    public DateTime? DecisionTimestamp { get; set; }
}
