namespace SAV_Flash.Articles.Domain.Entities;

public class Article
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string Nom { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public decimal PrixVente { get; set; }
    public int DureeGarantie { get; set; } // En mois
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<PieceDetachee> PiecesDetachees { get; set; } = new();
}


