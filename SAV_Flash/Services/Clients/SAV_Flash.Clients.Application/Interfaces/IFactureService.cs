namespace SAV_Flash.Clients.Application.Interfaces;

public interface IFactureService
{
    Task<bool> FactureExistsAsync(string numeroFacture);
}
