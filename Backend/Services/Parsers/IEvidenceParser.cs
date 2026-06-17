using Backend.DTOs;

namespace Backend.Services.Parsers;

public interface IEvidenceParser
{
    Task<List<EvidencePreviewRowDto>> ParseAsync(Stream stream);
}
