using System.Net;
using System.Text.Json;
using Microsoft.Data.SqlClient;

namespace HesithaAutoWorks.Api.Middleware;

public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (SqlException ex)
        {
            _logger.LogError(ex, "Database error while processing {Method} {Path}", context.Request.Method, context.Request.Path);
            await WriteProblemResponseAsync(
                context,
                HttpStatusCode.ServiceUnavailable,
                "Database error",
                _environment.IsDevelopment()
                    ? ex.Message
                    : "Unable to complete the database operation. Please verify SQL Server connectivity and schema setup.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception while processing {Method} {Path}", context.Request.Method, context.Request.Path);
            await WriteProblemResponseAsync(
                context,
                HttpStatusCode.InternalServerError,
                "An unexpected error occurred",
                _environment.IsDevelopment()
                    ? ex.Message
                    : "An internal server error occurred. Please try again later.");
        }
    }

    private static async Task WriteProblemResponseAsync(
        HttpContext context,
        HttpStatusCode statusCode,
        string title,
        string detail)
    {
        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.Clear();
        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/problem+json";

        var payload = new
        {
            type = $"https://httpstatuses.com/{(int)statusCode}",
            title,
            status = (int)statusCode,
            detail,
            traceId = context.TraceIdentifier
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(payload));
    }
}
