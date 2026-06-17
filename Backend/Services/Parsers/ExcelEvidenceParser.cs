using System.Globalization;
using OfficeOpenXml;
using Backend.DTOs;
using Backend.Exceptions;

namespace Backend.Services.Parsers;

public class ExcelEvidenceParser : IEvidenceParser
{
    public async Task<List<EvidencePreviewRowDto>> ParseAsync(Stream stream)
    {
        try
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

            var rows = new List<EvidencePreviewRowDto>();

            using var package = new ExcelPackage(stream);
            await Task.CompletedTask;

            var worksheet = package.Workbook.Worksheets.FirstOrDefault();
            if (worksheet is null)
            {
                throw new FileParseException("Excel file contains no worksheets.");
            }

            var rowCount = worksheet.Dimension?.Rows ?? 0;
            if (rowCount < 2)
            {
                return rows;
            }

            for (int row = 2; row <= rowCount; row++)
            {
                var employeeId = worksheet.Cells[row, 1].Text?.Trim();
                var completionDateStr = worksheet.Cells[row, 2].Text?.Trim();
                var course = worksheet.Cells[row, 3].Text?.Trim();

                if (string.IsNullOrWhiteSpace(employeeId) || string.IsNullOrWhiteSpace(course))
                {
                    continue;
                }

                DateTime completionDate;
                if (double.TryParse(completionDateStr, NumberStyles.Any, CultureInfo.InvariantCulture, out var oaDate))
                {
                    try
                    {
                        completionDate = DateTime.FromOADate(oaDate);
                    }
                    catch
                    {
                        if (!DateTime.TryParse(completionDateStr, CultureInfo.InvariantCulture, DateTimeStyles.None, out completionDate))
                        {
                            throw new FileParseException($"Invalid date format '{completionDateStr}' in Excel row {row}.");
                        }
                    }
                }
                else if (!DateTime.TryParse(completionDateStr, CultureInfo.InvariantCulture, DateTimeStyles.None, out completionDate))
                {
                    throw new FileParseException($"Invalid date format '{completionDateStr}' in Excel row {row}.");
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
            throw new FileParseException("Failed to parse Excel file.", ex);
        }
    }
}
