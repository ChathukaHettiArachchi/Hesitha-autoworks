namespace HesithaAutoWorks.Api.Models;

public sealed class MaintenanceBillItem
{
    public int Id { get; set; }
    public int MaintenanceId { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateTime CreatedAt { get; set; }
}
