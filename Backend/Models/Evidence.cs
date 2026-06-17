using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Evidence
{
    public int Id { get; set; }

    [Required]
    [MaxLength(32)]
    public required string EmployeeId { get; set; }

    public DateTime CompletionDate { get; set; }

    [Required]
    [MaxLength(128)]
    public required string Course { get; set; }

    public int ProgramId { get; set; }

    public int UploadedBy { get; set; }

    public DateTime UploadTimestamp { get; set; }

    public bool Validated { get; set; }

    [MaxLength(16)]
    public string? Confidence { get; set; }

    [ForeignKey(nameof(ProgramId))]
    public Program Program { get; set; } = null!;

    [ForeignKey(nameof(UploadedBy))]
    public User Uploader { get; set; } = null!;

    public ExceptionRecord? ExceptionRecord { get; set; }
}
