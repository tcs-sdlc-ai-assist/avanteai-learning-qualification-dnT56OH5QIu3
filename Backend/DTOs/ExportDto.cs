namespace Backend.DTOs;

public class ExportRequestDto
{
    public required string Format { get; set; }
    public string? Entity { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
}
