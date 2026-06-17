namespace Backend.DTOs;

public class EvidenceUploadResultDto
{
    public int StoredCount { get; set; }
    public int DuplicateCount { get; set; }
    public List<EvidencePreviewRowDto> Duplicates { get; set; } = new();
    public required string Status { get; set; }
}
