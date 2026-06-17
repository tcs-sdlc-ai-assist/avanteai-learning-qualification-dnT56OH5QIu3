namespace Backend.Exceptions;

public class AuditLogException : Exception
{
    public AuditLogException(string message) : base(message)
    {
    }

    public AuditLogException(string message, Exception innerException) : base(message, innerException)
    {
    }
}
