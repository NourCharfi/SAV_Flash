namespace SAV_Flash.Interventions.Application.Interfaces;

public interface IAuthApiClient
{
    Task<(bool Success, string? GeneratedPassword, List<string> Errors)> CreateUserWithAutoPasswordAsync(string email, string role);
}


