namespace Backend.DTOs;

public class EvidencePreviewRowDto
{
    public required string EmployeeId { get; set; }
    public DateTime CompletionDate { get; set; }
    public required string Course { get; set; }
}

public class EvidencePreviewResponseDto
{
    public List<EvidencePreviewRowDto> Rows { get; set; } = new();
    public int TotalRows { get; set; }
}
