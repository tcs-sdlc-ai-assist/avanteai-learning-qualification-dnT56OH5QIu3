namespace Backend.Exceptions;

public class FileParseException : Exception
{
    public FileParseException(string message) : base(message)
    {
    }

    public FileParseException(string message, Exception innerException) : base(message, innerException)
    {
    }
}
