using System.ComponentModel.DataAnnotations;

namespace HesithaAutoWorks.Api.DTOs;

public sealed class CreateMaintenanceRequest
{
    [Required(ErrorMessage = "Vehicle number is required.")]
    [StringLength(30, MinimumLength = 2, ErrorMessage = "Vehicle number must be between 2 and 30 characters.")]
    public string VehicleNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Customer name is required.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Customer name must be between 2 and 150 characters.")]
    public string CustomerName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Odometer reading is required.")]
    [Range(0, 10_000_000, ErrorMessage = "Odometer reading must be 0 or greater.")]
    public int? OdometerReading { get; set; }

    [Required(ErrorMessage = "Maintenance date is required.")]
    public DateTime? MaintenanceDate { get; set; }

    [Required(ErrorMessage = "Maintenance description is required.")]
    [StringLength(10000, MinimumLength = 3, ErrorMessage = "Maintenance description must be at least 3 characters.")]
    public string MaintenanceDescription { get; set; } = string.Empty;
}

public sealed class MaintenanceListItemDto
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public int? OdometerReading { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public DateTime CreatedAt { get; set; }
}

public sealed class MaintenanceDetailDto
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public int? OdometerReading { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public string MaintenanceDescription { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public sealed class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; set; } = Array.Empty<T>();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling(TotalCount / (double)PageSize) : 0;
}
