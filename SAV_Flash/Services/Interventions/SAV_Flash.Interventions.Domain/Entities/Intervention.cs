namespace SAV_Flash.Interventions.Domain.Entities;

public class Intervention
{
    public int Id { get; set; }
    public int ReclamationId { get; set; }
    
    // Nouveau système avec Technicien
    public int? TechnicienId { get; set; }
    public Technicien? Technicien { get; set; }
    
    // Ancien système (conservé pour compatibilité)
    public string TechnicienNom { get; set; } = string.Empty;
    
    public DateTime DateIntervention { get; set; }
    public InterventionStatut Statut { get; set; } = InterventionStatut.Planifiee;
    public bool EstGratuite { get; set; }
    public decimal? MontantMainOeuvre { get; set; }
    public string? Commentaire { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<PieceUtilisee> PiecesUtilisees { get; set; } = new();

    // Nouveaux champs pour le suivi technicien
    public DateTime? DateFin { get; set; }
    public TimeSpan? DureeEstimee { get; set; }
    public string? CommentairesTechnicien { get; set; }
    public decimal? CoutMainOeuvre { get; set; }
    public List<InterventionNote> Notes { get; set; } = new();

    public decimal MontantTotal
    {
        get
        {
            if (EstGratuite)
                return 0;

            var montantPieces = PiecesUtilisees?.Sum(p => p.SousTotal) ?? 0;
            var coutMainOeuvre = CoutMainOeuvre ?? MontantMainOeuvre ?? 0;

            return montantPieces + coutMainOeuvre;
        }
    }
}

public enum InterventionStatut
{
    Planifiee,
    EnCours,
    Terminee,
    Annulee,
    Reporte
}


