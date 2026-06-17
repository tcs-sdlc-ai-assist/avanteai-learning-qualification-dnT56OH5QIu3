using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Policy
{
    public int Id { get; set; }

    public int ProgramId { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Title { get; set; }

    [Required]
    public required string Rules { get; set; }

    public int CurrentVersion { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    [ForeignKey(nameof(ProgramId))]
    public Program Program { get; set; } = null!;

    public ICollection<PolicyVersion> PolicyVersions { get; set; } = new List<PolicyVersion>();
}
