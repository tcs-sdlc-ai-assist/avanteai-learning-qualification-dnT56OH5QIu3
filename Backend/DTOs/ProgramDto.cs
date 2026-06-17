using Backend.Models;

namespace Backend.DTOs;

public class CreateProgramDto
{
    public required string Name { get; set; }
    public required string TargetAudience { get; set; }
    public DateTime DueDate { get; set; }
}

public class UpdateProgramDto
{
    public required string Name { get; set; }
    public required string TargetAudience { get; set; }
    public DateTime DueDate { get; set; }
    public ProgramStatus Status { get; set; }
}

public class ProgramResponseDto
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string TargetAudience { get; set; }
    public DateTime DueDate { get; set; }
    public ProgramStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int PolicyCount { get; set; }
}
