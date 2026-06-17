using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public enum UserRole
{
    Manager,
    Qualifications,
    SharedServices,
    Sponsor
}

public class User
{
    public int Id { get; set; }

    [Required]
    public required string Email { get; set; }

    [Required]
    public required string PasswordHash { get; set; }

    [Required]
    public required string FullName { get; set; }

    public UserRole Role { get; set; }

    public DateTime CreatedAt { get; set; }
}
