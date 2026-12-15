namespace HesithaAutoWorks.Api.Models;

public sealed class VehicleMaintenance
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string NormalizedVehicleNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public int? OdometerReading { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public string MaintenanceDescription { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
