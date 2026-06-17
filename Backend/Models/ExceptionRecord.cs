using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public enum ExceptionStatus
{
    Pending,
    Approved,
    Overridden,
    Rejected
}

public class ExceptionRecord
{
    public int Id { get; set; }

    public int EvidenceId { get; set; }

    public ExceptionStatus Status { get; set; }

    [Required]
    [MaxLength(16)]
    public required string Confidence { get; set; }

    [Required]
    [MaxLength(256)]
    public required string Reason { get; set; }

    public int? ReviewerId { get; set; }

    [MaxLength(512)]
    public string? JustificationText { get; set; }

    public DateTime SLADeadline { get; set; }

    public DateTime? DecisionTimestamp { get; set; }

    [Timestamp]
    public byte[] RowVersion { get; set; } = null!;

    [ForeignKey(nameof(EvidenceId))]
    public Evidence Evidence { get; set; } = null!;

    [ForeignKey(nameof(ReviewerId))]
    public User? Reviewer { get; set; }
}
