using Microsoft.EntityFrameworkCore;
using SAV_Flash.Clients.Application.Interfaces;
using SAV_Flash.Clients.Infrastructure.Data;

namespace SAV_Flash.Clients.Infrastructure.Services;

public class FactureService : IFactureService
{
    private readonly ClientsDbContext _context;

    public FactureService(ClientsDbContext context)
    {
        _context = context;
    }

    public async Task<bool> FactureExistsAsync(string numeroFacture)
    {
        if (string.IsNullOrWhiteSpace(numeroFacture))
            return false;

        return await _context.Factures
            .AnyAsync(f => f.NumeroFacture == numeroFacture);
    }
}
