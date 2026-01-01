using SAV_Flash.Interventions.Domain.Entities;
using SAV_Flash.Shared.DTOs.Interventions;

namespace SAV_Flash.Interventions.Application.Interfaces;

public interface IInterventionService
{
    Task<InterventionDto?> CreateInterventionAsync(CreateInterventionDto dto);
    Task<InterventionListDto> GetAllInterventionsAsync(int page, int pageSize, string? statut = null);
    Task<InterventionDto?> GetInterventionByIdAsync(int id);
    Task<Intervention?> GetInterventionEntityByIdAsync(int id);
    Task<InterventionDto?> UpdateInterventionAsync(int id, UpdateInterventionDto dto);
    Task<InterventionDto?> UpdateInterventionStatutAsync(int id, UpdateInterventionStatutDto dto);
    Task<List<InterventionDto>> GetInterventionsByReclamationIdAsync(int reclamationId);
    Task<PieceUtiliseeDto?> AddPieceUtiliseeAsync(int interventionId, AddPieceUtiliseeDto dto);
    Task<PieceUtiliseeDto?> UpdatePieceUtiliseeAsync(int pieceUtiliseeId, UpdatePieceUtiliseeDto dto);
    Task<bool> DeletePieceUtiliseeAsync(int pieceUtiliseeId);
    Task<List<InterventionDto>> GetInterventionsByTechnicienAsync(int technicienId);
    Task<List<InterventionDto>> GetInterventionsPlanifieesAsync();
    Task<InterventionDto?> UpdateInterventionTechnicienAsync(int id, int technicienId);
    Task<InterventionDto?> UpdateInterventionByTechnicienAsync(int id, int technicienId, UpdateInterventionTechnicienDto dto);
    Task<bool> DeleteInterventionAsync(int id);
    Task<InterventionStatsDto> GetInterventionsStatsAsync();
    Task<AnalyticsDto> GetAnalyticsAsync(int? annee = null);
    Task<List<InterventionNoteDto>> GetInterventionNotesAsync(int interventionId);
    Task<InterventionNoteDto?> AddInterventionNoteAsync(int interventionId, CreateInterventionNoteDto dto, string createdBy);
    Task<InterventionNoteDto?> UpdateInterventionNoteAsync(int noteId, UpdateInterventionNoteDto dto, string modifiedBy);
    Task<bool> DeleteInterventionNoteAsync(int noteId, string userEmail);
}


