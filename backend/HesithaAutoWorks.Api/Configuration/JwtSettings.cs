namespace HesithaAutoWorks.Api.Configuration;

/// <summary>
/// Strongly-typed JWT configuration bound from appsettings.json / environment variables.
/// </summary>
public sealed class JwtSettings
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 60;
}
