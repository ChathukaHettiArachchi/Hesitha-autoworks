using HesithaAutoWorks.Api.DTOs;

namespace HesithaAutoWorks.Api.Repositories;

public interface IMaintenanceRepository
{
    Task<PagedResult<MaintenanceListItemDto>> GetAllAsync(
        int page,
        int pageSize,
        DateTime? maintenanceDate = null,
        CancellationToken cancellationToken = default);

    Task<PagedResult<MaintenanceListItemDto>> SearchAsync(
        string? query,
        int page,
        int pageSize,
        DateTime? maintenanceDate = null,
        CancellationToken cancellationToken = default);

    Task<MaintenanceDetailDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MaintenanceDetailDto>> GetByVehicleNumberAsync(
        string vehicleNumber,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<VehicleSummaryDto>> GetDistinctVehiclesAsync(
        string? query = null,
        CancellationToken cancellationToken = default);

    Task<MaintenanceDetailDto> CreateAsync(
        CreateMaintenanceRequest request,
        CancellationToken cancellationToken = default);
}
