using HesithaAutoWorks.Api.Models;

namespace HesithaAutoWorks.Api.Security;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAt) GenerateToken(User user);
}
