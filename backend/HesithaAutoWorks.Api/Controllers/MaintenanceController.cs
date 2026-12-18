using HesithaAutoWorks.Api.DTOs;
using HesithaAutoWorks.Api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HesithaAutoWorks.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class MaintenanceController : ControllerBase
{
    private readonly IMaintenanceRepository _maintenanceRepository;

    public MaintenanceController(IMaintenanceRepository maintenanceRepository)
    {
        _maintenanceRepository = maintenanceRepository;
    }

    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<MaintenanceListItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<MaintenanceListItemDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        [FromQuery] DateTime? date = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _maintenanceRepository.GetAllAsync(page, pageSize, date, cancellationToken);
        return Ok(result);
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(PagedResult<MaintenanceListItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<MaintenanceListItemDto>>> Search(
        [FromQuery] string? query = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        [FromQuery] DateTime? date = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _maintenanceRepository.SearchAsync(query, page, pageSize, date, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(MaintenanceDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MaintenanceDetailDto>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var record = await _maintenanceRepository.GetByIdAsync(id, cancellationToken);
        if (record is null)
        {
            return NotFound(new { message = $"Maintenance record with ID {id} was not found." });
        }

        return Ok(record);
    }

    [HttpGet("vehicles")]
    [ProducesResponseType(typeof(IReadOnlyList<VehicleSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<VehicleSummaryDto>>> GetDistinctVehicles(
        [FromQuery] string? query = null,
        CancellationToken cancellationToken = default)
    {
        var vehicles = await _maintenanceRepository.GetDistinctVehiclesAsync(query, cancellationToken);
        return Ok(vehicles);
    }

    [HttpGet("vehicle/{vehicleNumber}")]
    [ProducesResponseType(typeof(IReadOnlyList<MaintenanceDetailDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<MaintenanceDetailDto>>> GetByVehicle(
        string vehicleNumber,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(vehicleNumber))
        {
            return BadRequest(new { message = "Vehicle number is required." });
        }

        var records = await _maintenanceRepository.GetByVehicleNumberAsync(vehicleNumber, cancellationToken);
        return Ok(records);
    }

    [HttpPost]
    [ProducesResponseType(typeof(MaintenanceDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MaintenanceDetailDto>> Create(
        [FromBody] CreateMaintenanceRequest request,
        CancellationToken cancellationToken = default)
    {
        var created = await _maintenanceRepository.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }
}
