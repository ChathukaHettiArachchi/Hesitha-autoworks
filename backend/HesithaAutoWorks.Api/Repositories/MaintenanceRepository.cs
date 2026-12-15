using System.Text;
using Dapper;
using HesithaAutoWorks.Api.Data;
using HesithaAutoWorks.Api.DTOs;

namespace HesithaAutoWorks.Api.Repositories;

public sealed class MaintenanceRepository : IMaintenanceRepository
{
    private readonly IDbConnectionFactory _connectionFactory;

    public MaintenanceRepository(IDbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public Task<PagedResult<MaintenanceListItemDto>> GetAllAsync(
        int page,
        int pageSize,
        DateTime? maintenanceDate = null,
        CancellationToken cancellationToken = default)
    {
        return QueryPagedAsync(null, page, pageSize, maintenanceDate, cancellationToken);
    }

    public Task<PagedResult<MaintenanceListItemDto>> SearchAsync(
        string? query,
        int page,
        int pageSize,
        DateTime? maintenanceDate = null,
        CancellationToken cancellationToken = default)
    {
        return QueryPagedAsync(query, page, pageSize, maintenanceDate, cancellationToken);
    }

    public async Task<MaintenanceDetailDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        const string sql = """
            SELECT
                Id,
                VehicleNumber,
                CustomerName,
                OdometerReading,
                MaintenanceDate,
                MaintenanceDescription,
                CreatedAt,
                UpdatedAt
            FROM dbo.VehicleMaintenance
            WHERE Id = @Id;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(sql, new { Id = id }, cancellationToken: cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<MaintenanceDetailDto>(command);
    }

    public async Task<IReadOnlyList<MaintenanceDetailDto>> GetByVehicleNumberAsync(
        string vehicleNumber,
        CancellationToken cancellationToken = default)
    {
        string normalized = NormalizeForSearch(vehicleNumber);

        const string sql = """
            SELECT
                Id,
                VehicleNumber,
                CustomerName,
                OdometerReading,
                MaintenanceDate,
                MaintenanceDescription,
                CreatedAt,
                UpdatedAt
            FROM dbo.VehicleMaintenance
            WHERE NormalizedVehicleNumber = @NormalizedVehicleNumber
            ORDER BY MaintenanceDate DESC, Id DESC;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(
            sql,
            new { NormalizedVehicleNumber = normalized },
            cancellationToken: cancellationToken);

        var rows = await connection.QueryAsync<MaintenanceDetailDto>(command);
        return rows.AsList();
    }

    public async Task<MaintenanceDetailDto> CreateAsync(
        CreateMaintenanceRequest request,
        CancellationToken cancellationToken = default)
    {
        const string sql = """
            INSERT INTO dbo.VehicleMaintenance
            (
                VehicleNumber,
                CustomerName,
                OdometerReading,
                MaintenanceDate,
                MaintenanceDescription
            )
            OUTPUT
                INSERTED.Id,
                INSERTED.VehicleNumber,
                INSERTED.CustomerName,
                INSERTED.OdometerReading,
                INSERTED.MaintenanceDate,
                INSERTED.MaintenanceDescription,
                INSERTED.CreatedAt,
                INSERTED.UpdatedAt
            VALUES
            (
                @VehicleNumber,
                @CustomerName,
                @OdometerReading,
                @MaintenanceDate,
                @MaintenanceDescription
            );
            """;

        var parameters = new
        {
            VehicleNumber = NormalizeForDisplay(request.VehicleNumber),
            CustomerName = request.CustomerName.Trim(),
            OdometerReading = request.OdometerReading!.Value,
            MaintenanceDate = request.MaintenanceDate!.Value.Date,
            MaintenanceDescription = request.MaintenanceDescription.Trim()
        };

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(sql, parameters, cancellationToken: cancellationToken);
        return await connection.QuerySingleAsync<MaintenanceDetailDto>(command);
    }

    private async Task<PagedResult<MaintenanceListItemDto>> QueryPagedAsync(
        string? query,
        int page,
        int pageSize,
        DateTime? maintenanceDate,
        CancellationToken cancellationToken)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        int offset = (page - 1) * pageSize;

        var whereBuilder = new StringBuilder("WHERE 1 = 1");
        var parameters = new DynamicParameters();
        parameters.Add("Offset", offset);
        parameters.Add("PageSize", pageSize);

        if (!string.IsNullOrWhiteSpace(query))
        {
            string trimmed = query.Trim();
            string normalizedQuery = NormalizeForSearch(trimmed);

            whereBuilder.Append("""
                 AND (
                    VehicleNumber LIKE @LikeQuery
                    OR NormalizedVehicleNumber LIKE @NormalizedLikeQuery
                    OR CustomerName LIKE @LikeQuery
                )
                """);
            parameters.Add("LikeQuery", $"%{EscapeLike(trimmed)}%");
            parameters.Add("NormalizedLikeQuery", $"%{EscapeLike(normalizedQuery)}%");
        }

        if (maintenanceDate.HasValue)
        {
            whereBuilder.Append(" AND MaintenanceDate = @MaintenanceDate");
            parameters.Add("MaintenanceDate", maintenanceDate.Value.Date);
        }

        string whereClause = whereBuilder.ToString();

        string sql = $"""
            SELECT COUNT(*)
            FROM dbo.VehicleMaintenance
            {whereClause};

            SELECT
                Id,
                VehicleNumber,
                CustomerName,
                OdometerReading,
                MaintenanceDate,
                CreatedAt
            FROM dbo.VehicleMaintenance
            {whereClause}
            ORDER BY MaintenanceDate DESC, Id DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(sql, parameters, cancellationToken: cancellationToken);

        using var multi = await connection.QueryMultipleAsync(command);
        int totalCount = await multi.ReadSingleAsync<int>();
        var items = (await multi.ReadAsync<MaintenanceListItemDto>()).AsList();

        return new PagedResult<MaintenanceListItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    private static string NormalizeForDisplay(string vehicleNumber)
    {
        // Collapse consecutive whitespace and convert to uppercase for consistent display
        string[] parts = vehicleNumber.Trim().Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return string.Join(' ', parts).ToUpperInvariant();
    }

    private static string NormalizeForSearch(string vehicleNumber)
    {
        return vehicleNumber
            .Trim()
            .Replace(" ", string.Empty)
            .Replace("-", string.Empty)
            .ToUpperInvariant();
    }

    private static string EscapeLike(string value)
    {
        return value
            .Replace("[", "[[]")
            .Replace("%", "[%]")
            .Replace("_", "[_]");
    }
}
