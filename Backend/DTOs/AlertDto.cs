namespace Backend.DTOs;

public class AlertResponseDto
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public required string Message { get; set; }
    public DateTime Timestamp { get; set; }
    public bool IsRead { get; set; }
}

public class MarkAsReadRequestDto
{
    public List<int> AlertIds { get; set; } = new();
}

public class MarkAsReadResponseDto
{
    public int UpdatedCount { get; set; }
}
