namespace Backend.DTOs;

public class CreatePolicyDto
{
    public int ProgramId { get; set; }
    public required string Title { get; set; }
    public required string Rules { get; set; }
}

public class UpdatePolicyDto
{
    public required string Title { get; set; }
    public required string Rules { get; set; }
}

public class PolicyResponseDto
{
    public int Id { get; set; }
    public int ProgramId { get; set; }
    public required string ProgramName { get; set; }
    public required string Title { get; set; }
    public required string Rules { get; set; }
    public int CurrentVersion { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
