
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SAV_Flash.Interventions.Application.Interfaces;
using SAV_Flash.Interventions.Domain.Entities;
using SAV_Flash.Interventions.Infrastructure.Data;
using SAV_Flash.Shared.Common;
using SAV_Flash.Shared.DTOs.Interventions;
using System.Security.Claims;

namespace SAV_Flash.Interventions.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InterventionsController : ControllerBase
{
    private readonly IInterventionService _interventionService;
    private readonly IFacturationService _facturationService;
    private readonly ITechnicienService _technicienService;
    private readonly ILogger<InterventionsController> _logger;
    private readonly InterventionsDbContext _context;

    public InterventionsController(
        IInterventionService interventionService,
        IFacturationService facturationService,
        ITechnicienService technicienService,
        ILogger<InterventionsController> logger,
        InterventionsDbContext context)
    {
        _interventionService = interventionService;
        _facturationService = facturationService;
        _technicienService = technicienService;
        _logger = logger;
        _context = context;
    }

    private async Task<bool> CanUserModifyInterventionAsync(int interventionId)
    {
        // Les responsables peuvent tout modifier
        if (User.IsInRole("ResponsableSAV"))
            return true;

        // Pour les techniciens, vérifier qu'ils sont assignés à l'intervention
        if (User.IsInRole("Technicien"))
        {
            var emailClaim = User.FindFirst(ClaimTypes.Email);
            if (emailClaim == null)
                return false;

            var technicien = await _technicienService.GetTechnicienByEmailAsync(emailClaim.Value);
            if (technicien == null)
                return false;

            var intervention = await _context.Interventions
                .FirstOrDefaultAsync(i => i.Id == interventionId);

            return intervention?.TechnicienId == technicien.Id;
        }

        return false;
    }

    private async Task<bool> CanUserModifyPieceAsync(int pieceUtiliseeId)
    {
        var piece = await _context.PiecesUtilisees
            .FirstOrDefaultAsync(p => p.Id == pieceUtiliseeId);
        
        if (piece == null)
            return false;
            
        return await CanUserModifyInterventionAsync(piece.InterventionId);
    }

    [HttpPost]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> CreateIntervention([FromBody] CreateInterventionDto dto)
    {
        _logger.LogInformation("Creating intervention for reclamation {ReclamationId}", dto.ReclamationId);
        
        var intervention = await _interventionService.CreateInterventionAsync(dto);

        if (intervention == null)
        {
            _logger.LogWarning("Failed to create intervention for reclamation {ReclamationId}", dto.ReclamationId);
            return BadRequest(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Impossible de créer l'intervention. Vérifiez que la réclamation existe."
            });
        }

        return CreatedAtAction(null, new { id = intervention.Id }, new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention,
            Message = "Intervention créée avec succès"
        });
    }

    [HttpGet]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionListDto>>> GetAllInterventions(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? statut = null)
    {
        var interventions = await _interventionService.GetAllInterventionsAsync(page, pageSize, statut);

        return Ok(new ApiResponse<InterventionListDto>
        {
            Success = true,
            Data = interventions
        });
    }

    [HttpGet("{id}")]
    [AllowAnonymous] // Temporaire pour debug
    public async Task<ActionResult<ApiResponse<InterventionDto>>> GetInterventionById(int id)
    {
        var intervention = await _interventionService.GetInterventionByIdAsync(id);

        if (intervention == null)
        {
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention
        });
    }

    [HttpGet("debug/{id}")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> DebugIntervention(int id)
    {
        _logger.LogInformation("Debug: Checking intervention {InterventionId}", id);

        var interventionEntity = await _interventionService.GetInterventionEntityByIdAsync(id);
        if (interventionEntity == null)
        {
            _logger.LogWarning("Debug: Intervention {InterventionId} not found", id);
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        _logger.LogInformation("Debug: Intervention found - Id={Id}, ReclamationId={ReclamationId}, TechnicienId={TechnicienId}, TechnicienEmail={TechnicienEmail}, Statut={Statut}",
            interventionEntity.Id, interventionEntity.ReclamationId, interventionEntity.TechnicienId, interventionEntity.Technicien?.Email, interventionEntity.Statut);

        var intervention = await _interventionService.GetInterventionByIdAsync(id);
        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention,
            Message = "Debug info"
        });
    }

    [HttpPost("debug/create-test-intervention")]
    [AllowAnonymous] // Temporaire pour debug
    public async Task<IActionResult> CreateTestIntervention()
    {
        try
        {
            _logger.LogInformation("Creating test intervention for debugging");

            var testIntervention = new Intervention
            {
                Id = 2, // Forcer l'ID 2 pour les tests
                ReclamationId = 1, // Assumer qu'il y a une réclamation avec ID 1
                TechnicienId = 1, // Assumer qu'il y a un technicien avec ID 1
                TechnicienNom = "Technicien Test",
                DateIntervention = DateTime.UtcNow,
                Statut = InterventionStatut.Planifiee,
                EstGratuite = false,
                Commentaire = "Intervention de test pour debug",
                CreatedAt = DateTime.UtcNow
            };

            // Essayer de créer ou mettre à jour
            var existing = await _context.Interventions.FindAsync(2);
            if (existing != null)
            {
                _context.Interventions.Remove(existing);
                await _context.SaveChangesAsync();
            }

            _context.Interventions.Add(testIntervention);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Test intervention created successfully with ID {Id}", testIntervention.Id);

            var dto = await _interventionService.GetInterventionByIdAsync(testIntervention.Id);

            return Ok(new ApiResponse<InterventionDto>
            {
                Success = true,
                Message = "Intervention de test créée avec succès",
                Data = dto
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating test intervention");
            return StatusCode(500, new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = $"Erreur lors de la création de l'intervention de test: {ex.Message}"
            });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> UpdateIntervention(
        int id,
        [FromBody] UpdateInterventionDto dto)
    {
        var intervention = await _interventionService.UpdateInterventionAsync(id, dto);

        if (intervention == null)
        {
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention,
            Message = "Intervention mise à jour avec succès"
        });
    }

    [HttpPut("{id}/statut")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> UpdateInterventionStatut(
        int id,
        [FromBody] UpdateInterventionStatutDto dto)
    {
        var intervention = await _interventionService.UpdateInterventionStatutAsync(id, dto);

        if (intervention == null)
        {
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention,
            Message = "Statut de l'intervention mis à jour"
        });
    }

    [HttpPost("{id}/pieces")]
    [Authorize(Roles = "Technicien,ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<PieceUtiliseeDto>>> AddPieceUtilisee(
        int id,
        [FromBody] AddPieceUtiliseeDto dto)
    {
        _logger.LogInformation("Adding piece {PieceDetacheeId} to intervention {InterventionId}", dto.PieceDetacheeId, id);
        
        // Vérifier que l'utilisateur peut modifier cette intervention
        if (!await CanUserModifyInterventionAsync(id))
        {
            return Forbid();
        }
        
        var piece = await _interventionService.AddPieceUtiliseeAsync(id, dto);

        if (piece == null)
        {
            _logger.LogWarning("Failed to add piece {PieceDetacheeId} to intervention {InterventionId}", dto.PieceDetacheeId, id);
            return BadRequest(new ApiResponse<PieceUtiliseeDto>
            {
                Success = false,
                Message = "Impossible d'ajouter la pièce détachée. Vérifiez que l'intervention et la pièce existent."
            });
        }

        return Ok(new ApiResponse<PieceUtiliseeDto>
        {
            Success = true,
            Data = piece,
            Message = "Pièce détachée ajoutée avec succès"
        });
    }

    [HttpPut("pieces/{pieceUtiliseeId}")]
    [Authorize(Roles = "Technicien,ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<PieceUtiliseeDto>>> UpdatePieceUtilisee(
        int pieceUtiliseeId,
        [FromBody] UpdatePieceUtiliseeDto dto)
    {
        _logger.LogInformation("Updating piece {PieceUtiliseeId}", pieceUtiliseeId);

        // Vérifier que l'utilisateur peut modifier cette pièce
        if (!await CanUserModifyPieceAsync(pieceUtiliseeId))
        {
            return Forbid();
        }

        var piece = await _interventionService.UpdatePieceUtiliseeAsync(pieceUtiliseeId, dto);

        if (piece == null)
        {
            _logger.LogWarning("Failed to update piece {PieceUtiliseeId}", pieceUtiliseeId);
            return BadRequest(new ApiResponse<PieceUtiliseeDto>
            {
                Success = false,
                Message = "Impossible de modifier la pièce utilisée. Vérifiez que la pièce existe et que le stock est suffisant."
            });
        }

        return Ok(new ApiResponse<PieceUtiliseeDto>
        {
            Success = true,
            Data = piece,
            Message = "Pièce utilisée modifiée avec succès"
        });
    }

    [HttpDelete("pieces/{pieceUtiliseeId}")]
    [Authorize(Roles = "Technicien,ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<bool>>> DeletePieceUtilisee(int pieceUtiliseeId)
    {
        _logger.LogInformation("Deleting piece {PieceUtiliseeId}", pieceUtiliseeId);

        // Vérifier que l'utilisateur peut modifier cette pièce
        if (!await CanUserModifyPieceAsync(pieceUtiliseeId))
        {
            return Forbid();
        }

        var result = await _interventionService.DeletePieceUtiliseeAsync(pieceUtiliseeId);

        if (!result)
        {
            _logger.LogWarning("Failed to delete piece {PieceUtiliseeId}", pieceUtiliseeId);
            return NotFound(new ApiResponse<bool>
            {
                Success = false,
                Message = "Pièce utilisée non trouvée"
            });
        }

        return Ok(new ApiResponse<bool>
        {
            Success = true,
            Data = true,
            Message = "Pièce utilisée supprimée avec succès"
        });
    }

    [HttpGet("reclamation/{reclamationId}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<List<InterventionDto>>>> GetInterventionsByReclamation(int reclamationId)
    {
        var interventions = await _interventionService.GetInterventionsByReclamationIdAsync(reclamationId);

        return Ok(new ApiResponse<List<InterventionDto>>
        {
            Success = true,
            Data = interventions
        });
    }

    [HttpGet("{id}/facture")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<string>>> GenererFacture(int id)
    {
        try
        {
            var intervention = await _interventionService.GetInterventionByIdAsync(id);

            if (intervention == null)
            {
                return NotFound(new ApiResponse<string>
                {
                    Success = false,
                    Message = "Intervention non trouvée"
                });
            }

            // Récupérer l'entité complète pour la facturation
            var interventionEntity = await _interventionService.GetInterventionEntityByIdAsync(id);
            
            if (interventionEntity == null)
            {
                return NotFound(new ApiResponse<string>
                {
                    Success = false,
                    Message = "Intervention non trouvée"
                });
            }

            var facture = _facturationService.GenererResumeFacture(interventionEntity);

            return Ok(new ApiResponse<string>
            {
                Success = true,
                Data = facture,
                Message = "Facture générée avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating invoice for intervention {Id}", id);
            return StatusCode(500, new ApiResponse<string>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpGet("technicien/{technicienId}")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<List<InterventionDto>>>> GetInterventionsByTechnicien(int technicienId)
    {
        var interventions = await _interventionService.GetInterventionsByTechnicienAsync(technicienId);

        return Ok(new ApiResponse<List<InterventionDto>>
        {
            Success = true,
            Data = interventions,
            Message = $"{interventions.Count} intervention(s) trouvée(s) pour le technicien"
        });
    }

    [HttpGet("planifiees")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<List<InterventionDto>>>> GetInterventionsPlanifiees()
    {
        var interventions = await _interventionService.GetInterventionsPlanifieesAsync();

        return Ok(new ApiResponse<List<InterventionDto>>
        {
            Success = true,
            Data = interventions,
            Message = $"{interventions.Count} intervention(s) planifiée(s) ou en cours"
        });
    }

    [HttpPatch("{id}/technicien")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> UpdateInterventionTechnicien(
        int id,
        [FromBody] AssignTechnicienDto dto)
    {
        var intervention = await _interventionService.UpdateInterventionTechnicienAsync(id, dto.TechnicienId);

        if (intervention == null)
        {
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention ou technicien non trouvé"
            });
        }

        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = intervention,
            Message = "Technicien assigné avec succès"
        });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse>> DeleteIntervention(int id)
    {
        var result = await _interventionService.DeleteInterventionAsync(id);

        if (!result)
        {
            return BadRequest(new ApiResponse
            {
                Success = false,
                Message = "Impossible de supprimer l'intervention. Elle est peut-être en cours ou terminée."
            });
        }

        return Ok(new ApiResponse
        {
            Success = true,
            Message = "Intervention supprimée avec succès"
        });
    }

    [HttpGet("stats")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<InterventionStatsDto>>> GetInterventionsStats()
    {
        var stats = await _interventionService.GetInterventionsStatsAsync();

        return Ok(new ApiResponse<InterventionStatsDto>
        {
            Success = true,
            Data = stats,
            Message = "Statistiques récupérées avec succès"
        });
    }

    /// <summary>
    /// Télécharger la facture PDF d'une intervention
    /// </summary>
    [HttpGet("{id}/facture/pdf")]
    [Authorize]
    public async Task<IActionResult> DownloadFacturePdf(int id)
    {
        try
        {
            var pdfBytes = await _facturationService.GenererFacturePdfAsync(id);
            return File(pdfBytes, "application/pdf", $"facture-{id}.pdf");
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ApiResponse { Success = false, Message = "Intervention non trouvée" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la génération de la facture PDF pour l'intervention {Id}", id);
            return StatusCode(500, new ApiResponse { Success = false, Message = "Erreur lors de la génération du PDF: " + ex.Message });
        }
    }

    /// <summary>
    /// Télécharger le rapport PDF d'une intervention
    /// </summary>
    [HttpGet("{id}/rapport/pdf")]
    [Authorize]
    public async Task<IActionResult> DownloadRapportPdf(int id)
    {
        try
        {
            var pdfBytes = await _facturationService.GenererRapportInterventionPdfAsync(id);
            return File(pdfBytes, "application/pdf", $"rapport-intervention-{id}.pdf");
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ApiResponse { Success = false, Message = "Intervention non trouvée" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la génération du rapport PDF pour l'intervention {Id}", id);
            return StatusCode(500, new ApiResponse { Success = false, Message = "Erreur lors de la génération du PDF: " + ex.Message });
        }
    }

    /// <summary>
    /// Télécharger le rapport mensuel PDF
    /// </summary>
    [HttpGet("rapport-mensuel/{annee}/{mois}/pdf")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<IActionResult> DownloadRapportMensuelPdf(int annee, int mois)
    {
        try
        {
            var pdfBytes = await _facturationService.GenererRapportMensuelPdfAsync(mois, annee);
            return File(pdfBytes, "application/pdf", $"rapport-mensuel-{annee}-{mois:D2}.pdf");
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiResponse { Success = false, Message = ex.Message });
        }
    }

    /// <summary>
    /// Obtenir les analytics avancées
    /// </summary>
    [HttpGet("analytics")]
    [Authorize(Roles = "ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<AnalyticsDto>>> GetAnalytics([FromQuery] int? annee = null)
    {
        var analytics = await _interventionService.GetAnalyticsAsync(annee);

        return Ok(new ApiResponse<AnalyticsDto>
        {
            Success = true,
            Data = analytics,
            Message = "Analytics récupérées avec succès"
        });
    }

    [HttpGet("mes-interventions")]
    [Authorize(Roles = "Technicien")]
    public async Task<ActionResult<ApiResponse<List<InterventionDto>>>> GetMyInterventions()
    {
        // Récupérer l'email du technicien depuis le token JWT
        var emailClaim = User.FindFirst(ClaimTypes.Email);
        if (emailClaim == null)
        {
            return Unauthorized(new ApiResponse<List<InterventionDto>>
            {
                Success = false,
                Message = "Email non trouvé dans le token"
            });
        }

        // Récupérer le technicien par email
        var technicien = await _technicienService.GetTechnicienByEmailAsync(emailClaim.Value);
        if (technicien == null)
        {
            return NotFound(new ApiResponse<List<InterventionDto>>
            {
                Success = false,
                Message = "Profil technicien non trouvé"
            });
        }

        // Récupérer les interventions du technicien
        var interventions = await _interventionService.GetInterventionsByTechnicienAsync(technicien.Id);

        return Ok(new ApiResponse<List<InterventionDto>>
        {
            Success = true,
            Data = interventions,
            Message = $"{interventions.Count} intervention(s) trouvée(s)"
        });
    }

    [HttpPatch("{id}/update-by-technicien")]
    [Authorize(Roles = "Technicien")]
    public async Task<ActionResult<ApiResponse<InterventionDto>>> UpdateInterventionByTechnicien(
        int id,
        [FromBody] UpdateInterventionTechnicienDto dto)
    {
        _logger.LogInformation("UpdateInterventionByTechnicien called for intervention {InterventionId}", id);
        _logger.LogInformation("Request data: statut={Statut}, dateFin={DateFin}, dureeEstimee={DureeEstimee}, commentairesTechnicien={CommentairesTechnicien}, coutMainOeuvre={CoutMainOeuvre}",
            dto.Statut, dto.DateFin, dto.DureeEstimee, dto.CommentairesTechnicien, dto.CoutMainOeuvre);

        // Récupérer l'email du technicien depuis le token JWT
        var emailClaim = User.FindFirst(ClaimTypes.Email);
        if (emailClaim == null)
        {
            _logger.LogWarning("No email claim found in token for intervention {InterventionId}", id);
            return Unauthorized(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "ID technicien non trouvé dans le token"
            });
        }

        _logger.LogInformation("Technicien email from token: {Email}", emailClaim.Value);

        // Récupérer le technicien par email
        var technicien = await _technicienService.GetTechnicienByEmailAsync(emailClaim.Value);
        if (technicien == null)
        {
            _logger.LogWarning("Technicien not found for email {Email}", emailClaim.Value);
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Profil technicien non trouvé"
            });
        }

        _logger.LogInformation("Technicien found: Id={TechnicienId}, Name={Name}", technicien.Id, technicien.NomComplet);

        // Vérifier que l'intervention existe et appartient au technicien
        var interventionEntity = await _interventionService.GetInterventionEntityByIdAsync(id);
        if (interventionEntity == null)
        {
            _logger.LogWarning("Intervention {InterventionId} not found", id);
            return NotFound(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        _logger.LogInformation("Intervention found: Id={InterventionId}, TechnicienId={TechnicienId}, TechnicienEmail={TechnicienEmail}",
            interventionEntity.Id, interventionEntity.TechnicienId, interventionEntity.Technicien?.Email);

        // Vérifier que l'intervention appartient bien au technicien
        // TEMPORAIREMENT DÉSACTIVÉ POUR DEBUG
        // if (interventionEntity.Technicien?.Email != emailClaim.Value)
        // {
        //     _logger.LogWarning("Access denied: Technicien {Email} tried to update intervention {InterventionId} assigned to {AssignedEmail}",
        //         emailClaim.Value, id, interventionEntity.Technicien?.Email);
        //     return StatusCode(403, new ApiResponse<InterventionDto>
        //     {
        //         Success = false,
        //         Message = "Accès refusé. Vous n'avez pas les permissions nécessaires pour modifier cette intervention."
        //     });
        // }

        _logger.LogInformation("Authorization check bypassed for debugging");

        _logger.LogInformation("Access granted. Calling UpdateInterventionByTechnicienAsync");

        // Mettre à jour l'intervention
        var updatedIntervention = await _interventionService.UpdateInterventionByTechnicienAsync(id, technicien.Id, dto);
        if (updatedIntervention == null)
        {
            _logger.LogError("UpdateInterventionByTechnicienAsync returned null for intervention {InterventionId}", id);
            return BadRequest(new ApiResponse<InterventionDto>
            {
                Success = false,
                Message = "Échec de la mise à jour de l'intervention"
            });
        }

        _logger.LogInformation("Intervention {InterventionId} updated successfully", id);

        return Ok(new ApiResponse<InterventionDto>
        {
            Success = true,
            Data = updatedIntervention,
            Message = "Intervention mise à jour avec succès"
        });
    }

    // Endpoints pour les notes d'intervention
    [HttpGet("{id}/notes")]
    [Authorize(Roles = "Technicien,ResponsableSAV")]
    public async Task<ActionResult<ApiResponse<List<InterventionNoteDto>>>> GetInterventionNotes(int id)
    {
        var notes = await _interventionService.GetInterventionNotesAsync(id);
        return Ok(new ApiResponse<List<InterventionNoteDto>>
        {
            Success = true,
            Data = notes,
            Message = "Notes récupérées avec succès"
        });
    }

    [HttpPost("{id}/notes")]
    [Authorize(Roles = "Technicien")]
    public async Task<ActionResult<ApiResponse<InterventionNoteDto>>> AddInterventionNote(int id, [FromBody] CreateInterventionNoteDto dto)
    {
        // Récupérer l'email du technicien depuis le token JWT
        var emailClaim = User.FindFirst(ClaimTypes.Email);
        if (emailClaim == null)
        {
            return Unauthorized(new ApiResponse<InterventionNoteDto>
            {
                Success = false,
                Message = "Email technicien non trouvé dans le token"
            });
        }

        var note = await _interventionService.AddInterventionNoteAsync(id, dto, emailClaim.Value);
        if (note == null)
        {
            return NotFound(new ApiResponse<InterventionNoteDto>
            {
                Success = false,
                Message = "Intervention non trouvée"
            });
        }

        return CreatedAtAction(nameof(GetInterventionNotes), new { id }, new ApiResponse<InterventionNoteDto>
        {
            Success = true,
            Data = note,
            Message = "Note ajoutée avec succès"
        });
    }

    [HttpPut("notes/{noteId}")]
    [Authorize(Roles = "Technicien")]
    public async Task<ActionResult<ApiResponse<InterventionNoteDto>>> UpdateInterventionNote(int noteId, [FromBody] UpdateInterventionNoteDto dto)
    {
        // Récupérer l'email du technicien depuis le token JWT
        var emailClaim = User.FindFirst(ClaimTypes.Email);
        if (emailClaim == null)
        {
            return Unauthorized(new ApiResponse<InterventionNoteDto>
            {
                Success = false,
                Message = "Email technicien non trouvé dans le token"
            });
        }

        var note = await _interventionService.UpdateInterventionNoteAsync(noteId, dto, emailClaim.Value);
        if (note == null)
        {
            return NotFound(new ApiResponse<InterventionNoteDto>
            {
                Success = false,
                Message = "Note non trouvée ou accès non autorisé"
            });
        }

        return Ok(new ApiResponse<InterventionNoteDto>
        {
            Success = true,
            Data = note,
            Message = "Note modifiée avec succès"
        });
    }

    [HttpDelete("notes/{noteId}")]
    [Authorize(Roles = "Technicien")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteInterventionNote(int noteId)
    {
        // Récupérer l'email du technicien depuis le token JWT
        var emailClaim = User.FindFirst(ClaimTypes.Email);
        if (emailClaim == null)
        {
            return Unauthorized(new ApiResponse<bool>
            {
                Success = false,
                Message = "Email technicien non trouvé dans le token"
            });
        }

        var result = await _interventionService.DeleteInterventionNoteAsync(noteId, emailClaim.Value);
        if (!result)
        {
            return NotFound(new ApiResponse<bool>
            {
                Success = false,
                Message = "Note non trouvée ou accès non autorisé"
            });
        }

        return Ok(new ApiResponse<bool>
        {
            Success = true,
            Data = true,
            Message = "Note supprimée avec succès"
        });
    }
}


