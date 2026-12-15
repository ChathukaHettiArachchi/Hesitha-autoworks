using HesithaAutoWorks.Api.Models;

namespace HesithaAutoWorks.Api.Repositories;

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
}
