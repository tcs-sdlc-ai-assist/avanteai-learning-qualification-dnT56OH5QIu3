using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public enum ProgramStatus
{
    Active,
    Inactive,
    Archived
}

public class Program
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Name { get; set; }

    [Required]
    [MaxLength(100)]
    public required string TargetAudience { get; set; }

    public DateTime DueDate { get; set; }

    public ProgramStatus Status { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public ICollection<Policy> Policies { get; set; } = new List<Policy>();
}
