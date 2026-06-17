using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class PolicyVersion
{
    public int Id { get; set; }

    public int PolicyId { get; set; }

    public int Version { get; set; }

    [Required]
    public required string Rules { get; set; }

    public DateTime CreatedAt { get; set; }

    [ForeignKey(nameof(PolicyId))]
    public Policy Policy { get; set; } = null!;
}
