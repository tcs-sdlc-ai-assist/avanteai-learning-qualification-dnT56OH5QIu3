using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Alert
{
    public int Id { get; set; }

    public int UserId { get; set; }

    [Required]
    [MaxLength(128)]
    public required string Title { get; set; }

    [Required]
    public required string Message { get; set; }

    public DateTime Timestamp { get; set; }

    public bool IsRead { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
}
