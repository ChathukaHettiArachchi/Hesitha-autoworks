using System.ComponentModel.DataAnnotations;

namespace HesithaAutoWorks.Api.DTOs;

public static class BillCategories
{
    public const string Labour = "Labour";
    public const string Material = "Material";
    public const string ExternalService = "ExternalService";

    public static readonly HashSet<string> Allowed = new(StringComparer.Ordinal)
    {
        Labour,
        Material,
        ExternalService
    };
}

public sealed class BillItemRequest
{
    [Required(ErrorMessage = "Category is required.")]
    [RegularExpression("^(Labour|Material|ExternalService)$", ErrorMessage = "Category must be Labour, Material, or ExternalService.")]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Item description is required.")]
    [StringLength(300, MinimumLength = 1, ErrorMessage = "Item description must be between 1 and 300 characters.")]
    public string Description { get; set; } = string.Empty;

    [Range(0, 100_000_000, ErrorMessage = "Amount must be 0 or greater.")]
    public decimal Amount { get; set; }
}

public sealed class BillItemDto
{
    public int Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}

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

    [StringLength(10000)]
    public string? MaintenanceDescription { get; set; }

    [MinLength(1, ErrorMessage = "At least one bill item (labour, material, or external service) is required.")]
    public List<BillItemRequest> BillItems { get; set; } = new();
}

public sealed class MaintenanceListItemDto
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public int? OdometerReading { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public decimal TotalAmount { get; set; }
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
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public IReadOnlyList<BillItemDto> BillItems { get; set; } = Array.Empty<BillItemDto>();
}

public sealed class VehicleSummaryDto
{
    public string VehicleNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public DateTime LastMaintenanceDate { get; set; }
    public int TotalVisits { get; set; }
    public decimal TotalSpent { get; set; }
}

public sealed class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; set; } = Array.Empty<T>();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling(TotalCount / (double)PageSize) : 0;
}
