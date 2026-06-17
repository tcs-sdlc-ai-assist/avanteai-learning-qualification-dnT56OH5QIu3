using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class AuditLog
{
    public int Id { get; set; }

    public int UserId { get; set; }

    [Required]
    [MaxLength(32)]
    public required string Action { get; set; }

    [Required]
    [MaxLength(64)]
    public required string Entity { get; set; }

    public int? EntityId { get; set; }

    public DateTime Timestamp { get; set; }

    public string? Details { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
}
