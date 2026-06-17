using System.Net;
using System.Text.Json;
using Backend.Exceptions;

namespace Backend.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, errorName) = exception switch
        {
            NotFoundException => ((int)HttpStatusCode.NotFound, nameof(NotFoundException)),
            Backend.Exceptions.ValidationException => ((int)HttpStatusCode.BadRequest, nameof(Backend.Exceptions.ValidationException)),
            ConflictException => ((int)HttpStatusCode.Conflict, nameof(ConflictException)),
            UnauthorizedException => ((int)HttpStatusCode.Unauthorized, nameof(UnauthorizedException)),
            FileParseException => ((int)HttpStatusCode.UnprocessableEntity, nameof(FileParseException)),
            ExceptionWorkflowException => ((int)HttpStatusCode.BadRequest, nameof(ExceptionWorkflowException)),
            AuditLogException => ((int)HttpStatusCode.InternalServerError, nameof(AuditLogException)),
            ExportException => ((int)HttpStatusCode.InternalServerError, nameof(ExportException)),
            _ => ((int)HttpStatusCode.InternalServerError, "Exception")
        };

        _logger.LogError(exception, "Unhandled exception {ErrorName}: {Message}", errorName, exception.Message);

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var response = new
        {
            error = errorName,
            message = exception.Message,
            statusCode
        };

        var jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        var json = JsonSerializer.Serialize(response, jsonOptions);
        await context.Response.WriteAsync(json);
    }
}

public static class ExceptionHandlingMiddlewareExtensions
{
    public static IApplicationBuilder UseExceptionHandling(this IApplicationBuilder app)
    {
        return app.UseMiddleware<ExceptionHandlingMiddleware>();
    }
}
