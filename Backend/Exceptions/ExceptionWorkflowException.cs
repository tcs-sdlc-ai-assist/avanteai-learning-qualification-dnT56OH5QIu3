namespace Backend.Exceptions;

public class ExceptionWorkflowException : Exception
{
    public ExceptionWorkflowException(string message) : base(message)
    {
    }

    public ExceptionWorkflowException(string message, Exception innerException) : base(message, innerException)
    {
    }
}
