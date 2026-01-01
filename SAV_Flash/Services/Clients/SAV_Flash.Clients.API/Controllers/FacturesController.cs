using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SAV_Flash.Clients.Application.Interfaces;
using SAV_Flash.Shared.Common;

namespace SAV_Flash.Clients.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FacturesController : ControllerBase
{
    private readonly IFactureService _factureService;

    public FacturesController(IFactureService factureService)
    {
        _factureService = factureService;
    }

    [HttpGet("check/{numeroFacture}")]
    [Authorize(Roles = $"{Roles.Client},{Roles.ResponsableSAV}")]
    public async Task<ActionResult<ApiResponse<bool>>> CheckFactureExists(string numeroFacture)
    {
        var exists = await _factureService.FactureExistsAsync(numeroFacture);
        return Ok(new ApiResponse<bool>
        {
            Success = true,
            Data = exists
        });
    }
}
