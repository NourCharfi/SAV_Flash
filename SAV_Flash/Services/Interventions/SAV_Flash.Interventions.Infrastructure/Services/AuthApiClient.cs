using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SAV_Flash.Interventions.Application.Interfaces;
using SAV_Flash.Shared.Common;

namespace SAV_Flash.Interventions.Infrastructure.Services;

public class AuthApiClient : IAuthApiClient
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthApiClient> _logger;

    public AuthApiClient(HttpClient httpClient, IConfiguration configuration, ILogger<AuthApiClient> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
        _httpClient.BaseAddress = new Uri(_configuration["Services:AuthApi"] ?? "https://localhost:5001");

        // Ajouter l'API Key pour la communication inter-services
        var apiKey = _configuration["InterServiceApiKey"];
        if (!string.IsNullOrEmpty(apiKey))
        {
            _httpClient.DefaultRequestHeaders.Add("X-API-Key", apiKey);
        }
    }

    public async Task<(bool Success, string? GeneratedPassword, List<string> Errors)> CreateUserWithAutoPasswordAsync(string email, string role)
    {
        try
        {
            var url = "/api/auth/create-user-auto-password";
            var requestBody = new { Email = email, Role = role };

            _logger.LogInformation("Calling Auth API: POST {Url} for email {Email}", url, email);

            var response = await _httpClient.PostAsJsonAsync(url, requestBody);

            _logger.LogInformation("Auth API response: {StatusCode}", response.StatusCode);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Auth API returned {StatusCode}: {Content}", response.StatusCode, errorContent);
                return (false, null, new List<string> { $"Erreur API Auth: {response.StatusCode}" });
            }

            var apiResponse = await response.Content.ReadFromJsonAsync<ApiResponse<CreateUserAutoPasswordResponseDto>>();
            if (apiResponse == null || !apiResponse.Success)
            {
                var errors = apiResponse?.Errors ?? new List<string> { "Réponse invalide de l'API Auth" };
                return (false, null, errors);
            }

            return (true, apiResponse.Data?.GeneratedPassword, new List<string>());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de l'appel à l'API Auth pour la création d'utilisateur avec mot de passe auto");
            return (false, null, new List<string> { $"Erreur de communication: {ex.Message}" });
        }
    }
}

public class CreateUserAutoPasswordResponseDto
{
    public string GeneratedPassword { get; set; } = string.Empty;
}


