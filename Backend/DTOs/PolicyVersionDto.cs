namespace Backend.DTOs;

public class PolicyVersionResponseDto
{
    public int Id { get; set; }
    public int PolicyId { get; set; }
    public int Version { get; set; }
    public required string Rules { get; set; }
    public DateTime CreatedAt { get; set; }
}
