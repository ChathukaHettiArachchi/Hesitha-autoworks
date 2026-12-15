using System.Data;
using Microsoft.Data.SqlClient;

namespace HesithaAutoWorks.Api.Data;

/// <summary>
/// SQL Server implementation of <see cref="IDbConnectionFactory"/> using Microsoft.Data.SqlClient
/// and the centralized DefaultConnection string from configuration.
/// </summary>
public sealed class SqlConnectionFactory : IDbConnectionFactory
{
    private readonly string _connectionString;

    public SqlConnectionFactory(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "Connection string 'DefaultConnection' is not configured. " +
                "Please set ConnectionStrings:DefaultConnection in appsettings.json, User Secrets, or environment variables.");
    }

    public string GetConnectionString() => _connectionString;

    public IDbConnection CreateConnection()
    {
        return new SqlConnection(_connectionString);
    }
}
