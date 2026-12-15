using System.ComponentModel.DataAnnotations;

namespace HesithaAutoWorks.Api.DTOs;

public sealed class LoginRequest
{
    [Required(ErrorMessage = "Username is required.")]
    [StringLength(100, MinimumLength = 1)]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    [StringLength(200, MinimumLength = 1)]
    public string Password { get; set; } = string.Empty;
}

public sealed class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}
