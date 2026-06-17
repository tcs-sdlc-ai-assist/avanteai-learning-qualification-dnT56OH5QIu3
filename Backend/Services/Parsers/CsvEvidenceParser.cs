using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using Backend.DTOs;
using Backend.Exceptions;

namespace Backend.Services.Parsers;

public class CsvEvidenceParser : IEvidenceParser
{
    public async Task<List<EvidencePreviewRowDto>> ParseAsync(Stream stream)
    {
        try
        {
            var rows = new List<EvidencePreviewRowDto>();

            using var reader = new StreamReader(stream);
            using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
            {
                HasHeaderRecord = true,
                TrimOptions = TrimOptions.Trim
            });

            await csv.ReadAsync();
            csv.ReadHeader();

            while (await csv.ReadAsync())
            {
                var employeeId = csv.GetField<string>("EmployeeId");
                var completionDateStr = csv.GetField<string>("CompletionDate");
                var course = csv.GetField<string>("Course");

                if (string.IsNullOrWhiteSpace(employeeId) || string.IsNullOrWhiteSpace(course))
                {
                    continue;
                }

                if (!DateTime.TryParse(completionDateStr, CultureInfo.InvariantCulture, DateTimeStyles.None, out var completionDate))
                {
                    throw new FileParseException($"Invalid date format '{completionDateStr}' in CSV row {csv.Parser.RawRow}.");
                }

                rows.Add(new EvidencePreviewRowDto
                {
                    EmployeeId = employeeId,
                    CompletionDate = completionDate,
                    Course = course
                });
            }

            return rows;
        }
        catch (FileParseException)
        {
            throw;
        }
        catch (Exception ex)
        {
            throw new FileParseException("Failed to parse CSV file.", ex);
        }
    }
}
