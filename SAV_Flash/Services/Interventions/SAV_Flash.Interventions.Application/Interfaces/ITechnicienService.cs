using SAV_Flash.Shared.DTOs.Interventions;

namespace SAV_Flash.Interventions.Application.Interfaces;

public interface ITechnicienService
{
    Task<List<TechnicienDto>> GetAllTechniciensAsync(bool? disponible = null);
    Task<TechnicienDetailsDto?> GetTechnicienByIdAsync(int id);
    Task<TechnicienDetailsDto?> GetTechnicienByEmailAsync(string email);
    Task<List<TechnicienDto>> GetTechniciensBySpecialiteAsync(string specialite);
    Task<List<TechnicienDto>> GetTechniciensDisponiblesAsync();
    Task<TechnicienDto?> CreateTechnicienAsync(CreateTechnicienDto dto);
    Task<TechnicienDto?> UpdateTechnicienAsync(int id, UpdateTechnicienDto dto);
    Task<TechnicienDto?> UpdateTechnicienProfileAsync(string email, UpdateTechnicienDto dto);
    Task<TechnicienDto?> UpdateDisponibiliteAsync(int id, bool estDisponible);
    Task<bool> DeleteTechnicienAsync(int id);
    Task<List<InterventionDto>> GetTechnicienInterventionsAsync(int technicienId, string? statut = null, DateTime? dateDebut = null, DateTime? dateFin = null);
    Task<TechnicienStatsDto> GetTechnicienStatsAsync(int technicienId);
    Task<TechniciensStatsGlobalesDto> GetTechniciensStatsGlobalesAsync();
}


