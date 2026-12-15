using System.Data;

namespace HesithaAutoWorks.Api.Data;

/// <summary>
/// Centralized factory for creating database connections.
/// </summary>
public interface IDbConnectionFactory
{
    IDbConnection CreateConnection();
    string GetConnectionString();
}
