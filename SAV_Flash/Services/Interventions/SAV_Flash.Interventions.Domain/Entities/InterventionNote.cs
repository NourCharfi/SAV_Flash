namespace SAV_Flash.Interventions.Domain.Entities;

public class InterventionNote
{
    public int Id { get; set; }
    public int InterventionId { get; set; }
    public Intervention Intervention { get; set; } = null!;
    public string Note { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty; // Email du technicien
    public DateTime? ModifiedAt { get; set; }
    public string? ModifiedBy { get; set; } // Email du technicien qui a modifié
}


