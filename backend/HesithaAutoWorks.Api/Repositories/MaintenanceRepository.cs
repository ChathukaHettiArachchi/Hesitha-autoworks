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
                TotalAmount,
                CreatedAt,
                UpdatedAt
            FROM dbo.VehicleMaintenance
            WHERE Id = @Id;

            SELECT
                Id,
                Category,
                Description,
                Amount
            FROM dbo.MaintenanceBillItems
            WHERE MaintenanceId = @Id
            ORDER BY Id ASC;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(sql, new { Id = id }, cancellationToken: cancellationToken);

        using var multi = await connection.QueryMultipleAsync(command);
        var record = await multi.ReadSingleOrDefaultAsync<MaintenanceDetailDto>();
        if (record is null)
        {
            return null;
        }

        record.BillItems = (await multi.ReadAsync<BillItemDto>()).AsList();
        return record;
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
                TotalAmount,
                CreatedAt,
                UpdatedAt
            FROM dbo.VehicleMaintenance
            WHERE NormalizedVehicleNumber = @NormalizedVehicleNumber
            ORDER BY MaintenanceDate DESC, Id DESC;

            SELECT
                bi.Id,
                bi.MaintenanceId,
                bi.Category,
                bi.Description,
                bi.Amount
            FROM dbo.MaintenanceBillItems bi
            INNER JOIN dbo.VehicleMaintenance vm ON vm.Id = bi.MaintenanceId
            WHERE vm.NormalizedVehicleNumber = @NormalizedVehicleNumber
            ORDER BY bi.Id ASC;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(
            sql,
            new { NormalizedVehicleNumber = normalized },
            cancellationToken: cancellationToken);

        using var multi = await connection.QueryMultipleAsync(command);
        var records = (await multi.ReadAsync<MaintenanceDetailDto>()).AsList();
        var items = (await multi.ReadAsync<BillItemWithParent>()).AsList();

        var itemsByMaintenance = items
            .GroupBy(i => i.MaintenanceId)
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<BillItemDto>)g.Select(x => new BillItemDto
                {
                    Id = x.Id,
                    Category = x.Category,
                    Description = x.Description,
                    Amount = x.Amount
                }).ToList());

        foreach (var record in records)
        {
            if (itemsByMaintenance.TryGetValue(record.Id, out var billItems))
            {
                record.BillItems = billItems;
            }
        }

        return records;
    }

    public async Task<IReadOnlyList<VehicleSummaryDto>> GetDistinctVehiclesAsync(
        string? query = null,
        CancellationToken cancellationToken = default)
    {
        var whereBuilder = new StringBuilder("WHERE 1 = 1");
        var parameters = new DynamicParameters();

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

        string sql = $"""
            WITH Ranked AS (
                SELECT
                    NormalizedVehicleNumber,
                    VehicleNumber,
                    CustomerName,
                    MaintenanceDate,
                    TotalAmount,
                    ROW_NUMBER() OVER (
                        PARTITION BY NormalizedVehicleNumber
                        ORDER BY MaintenanceDate DESC, Id DESC
                    ) AS rn
                FROM dbo.VehicleMaintenance
                {whereBuilder}
            ),
            Aggregated AS (
                SELECT
                    NormalizedVehicleNumber,
                    MAX(MaintenanceDate) AS LastMaintenanceDate,
                    COUNT(*) AS TotalVisits,
                    SUM(TotalAmount) AS TotalSpent
                FROM dbo.VehicleMaintenance
                {whereBuilder}
                GROUP BY NormalizedVehicleNumber
            )
            SELECT
                r.VehicleNumber,
                r.CustomerName,
                a.LastMaintenanceDate,
                a.TotalVisits,
                a.TotalSpent
            FROM Aggregated a
            INNER JOIN Ranked r
                ON r.NormalizedVehicleNumber = a.NormalizedVehicleNumber
               AND r.rn = 1
            ORDER BY a.LastMaintenanceDate DESC, r.VehicleNumber ASC;
            """;

        using var connection = _connectionFactory.CreateConnection();
        var command = new CommandDefinition(sql, parameters, cancellationToken: cancellationToken);
        var rows = await connection.QueryAsync<VehicleSummaryDto>(command);
        return rows.AsList();
    }

    public async Task<MaintenanceDetailDto> CreateAsync(
        CreateMaintenanceRequest request,
        CancellationToken cancellationToken = default)
    {
        const string insertHeaderSql = """
            INSERT INTO dbo.VehicleMaintenance
            (
                VehicleNumber,
                CustomerName,
                OdometerReading,
                MaintenanceDate,
                MaintenanceDescription,
                TotalAmount
            )
            OUTPUT
                INSERTED.Id,
                INSERTED.VehicleNumber,
                INSERTED.CustomerName,
                INSERTED.OdometerReading,
                INSERTED.MaintenanceDate,
                INSERTED.MaintenanceDescription,
                INSERTED.TotalAmount,
                INSERTED.CreatedAt,
                INSERTED.UpdatedAt
            VALUES
            (
                @VehicleNumber,
                @CustomerName,
                @OdometerReading,
                @MaintenanceDate,
                @MaintenanceDescription,
                @TotalAmount
            );
            """;

        const string insertItemSql = """
            INSERT INTO dbo.MaintenanceBillItems
            (
                MaintenanceId,
                Category,
                Description,
                Amount
            )
            OUTPUT
                INSERTED.Id,
                INSERTED.Category,
                INSERTED.Description,
                INSERTED.Amount
            VALUES
            (
                @MaintenanceId,
                @Category,
                @Description,
                @Amount
            );
            """;

        var billItems = request.BillItems ?? new List<BillItemRequest>();
        decimal totalAmount = billItems.Sum(i => i.Amount);
        string description = BuildMaintenanceDescription(request.MaintenanceDescription, billItems);

        var headerParams = new
        {
            VehicleNumber = NormalizeForDisplay(request.VehicleNumber),
            CustomerName = request.CustomerName.Trim(),
            OdometerReading = request.OdometerReading!.Value,
            MaintenanceDate = request.MaintenanceDate!.Value.Date,
            MaintenanceDescription = description,
            TotalAmount = totalAmount
        };

        using var connection = _connectionFactory.CreateConnection();
        connection.Open();
        using var transaction = connection.BeginTransaction();

        try
        {
            var created = await connection.QuerySingleAsync<MaintenanceDetailDto>(
                new CommandDefinition(insertHeaderSql, headerParams, transaction, cancellationToken: cancellationToken));

            var savedItems = new List<BillItemDto>(billItems.Count);
            foreach (var item in billItems)
            {
                var savedItem = await connection.QuerySingleAsync<BillItemDto>(
                    new CommandDefinition(
                        insertItemSql,
                        new
                        {
                            MaintenanceId = created.Id,
                            Category = item.Category.Trim(),
                            Description = item.Description.Trim(),
                            item.Amount
                        },
                        transaction,
                        cancellationToken: cancellationToken));

                savedItems.Add(savedItem);
            }

            transaction.Commit();
            created.BillItems = savedItems;
            return created;
        }
        catch
        {
            transaction.Rollback();
            throw;
        }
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
                TotalAmount,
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

    private sealed class BillItemWithParent
    {
        public int Id { get; set; }
        public int MaintenanceId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
    }

    private static string BuildMaintenanceDescription(string? notes, IReadOnlyList<BillItemRequest> items)
    {
        var lines = new List<string>();
        foreach (var item in items)
        {
            string label = item.Category switch
            {
                BillCategories.Labour => "Labour",
                BillCategories.Material => "Material",
                BillCategories.ExternalService => "External Service",
                _ => item.Category
            };
            lines.Add($"- [{label}] {item.Description.Trim()}");
        }

        if (!string.IsNullOrWhiteSpace(notes))
        {
            if (lines.Count > 0)
            {
                lines.Add(string.Empty);
            }
            lines.Add($"Notes: {notes.Trim()}");
        }

        return lines.Count > 0 ? string.Join(Environment.NewLine, lines) : "Service Bill";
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
