using Backend.Models;

namespace Backend.DTOs;

public class ApproveRequestDto
{
}

public class OverrideRequestDto
{
    public required string JustificationText { get; set; }
}

public class RejectRequestDto
{
}

public class ActionResultDto
{
    public int Id { get; set; }
    public ExceptionStatus Status { get; set; }
    public required string Message { get; set; }
}
