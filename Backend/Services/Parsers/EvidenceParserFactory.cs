using Backend.Exceptions;

namespace Backend.Services.Parsers;

public class EvidenceParserFactory
{
    public IEvidenceParser GetParser(string fileName)
    {
        var extension = Path.GetExtension(fileName)?.ToLowerInvariant();

        return extension switch
        {
            ".csv" => new CsvEvidenceParser(),
            ".xlsx" or ".xls" => new ExcelEvidenceParser(),
            _ => throw new FileParseException($"Unsupported file type '{extension}'. Only .csv, .xlsx, and .xls files are supported.")
        };
    }
}
