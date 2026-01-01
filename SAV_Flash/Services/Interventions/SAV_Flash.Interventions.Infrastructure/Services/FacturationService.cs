using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using SAV_Flash.Interventions.Application.Interfaces;
using SAV_Flash.Interventions.Domain.Entities;
using SAV_Flash.Interventions.Infrastructure.Data;
using System.Text;

namespace SAV_Flash.Interventions.Infrastructure.Services;

public class FacturationService : IFacturationService
{
    private readonly ILogger<FacturationService> _logger;
    private readonly InterventionsDbContext _context;

    public FacturationService(ILogger<FacturationService> logger, InterventionsDbContext context)
    {
        _logger = logger;
        _context = context;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public decimal CalculerMontantIntervention(Intervention intervention)
    {
        if (intervention.EstGratuite)
        {
            _logger.LogInformation("Intervention {InterventionId} est gratuite (sous garantie)", intervention.Id);
            return 0;
        }

        var montantPieces = intervention.PiecesUtilisees?.Sum(p => p.SousTotal) ?? 0;
        var montantMainOeuvre = intervention.MontantMainOeuvre ?? 0;
        var total = montantPieces + montantMainOeuvre;

        _logger.LogInformation(
            "Intervention {InterventionId} - Pièces: {MontantPieces:C}, Main d'œuvre: {MontantMainOeuvre:C}, Total: {Total:C}",
            intervention.Id, montantPieces, montantMainOeuvre, total);

        return total;
    }

    public bool PeutEtreFacturee(Intervention intervention)
    {
        // Une intervention peut être facturée si :
        // 1. Elle n'est pas gratuite
        // 2. Elle est terminée
        // 3. Elle a un montant > 0

        if (intervention.EstGratuite)
        {
            _logger.LogInformation("Intervention {InterventionId} ne peut pas être facturée (gratuite)", intervention.Id);
            return false;
        }

        if (intervention.Statut != InterventionStatut.Terminee)
        {
            _logger.LogInformation("Intervention {InterventionId} ne peut pas être facturée (statut: {Statut})", 
                intervention.Id, intervention.Statut);
            return false;
        }

        var montant = CalculerMontantIntervention(intervention);
        if (montant <= 0)
        {
            _logger.LogInformation("Intervention {InterventionId} ne peut pas être facturée (montant: {Montant})", 
                intervention.Id, montant);
            return false;
        }

        return true;
    }

    public string GenererResumeFacture(Intervention intervention)
    {
        var sb = new StringBuilder();
        sb.AppendLine("=== FACTURE D'INTERVENTION ===");
        sb.AppendLine($"Intervention N°: {intervention.Id}");
        sb.AppendLine($"Réclamation N°: {intervention.ReclamationId}");
        sb.AppendLine($"Date: {intervention.DateIntervention:dd/MM/yyyy}");
        sb.AppendLine($"Technicien: {intervention.TechnicienNom}");
        sb.AppendLine();

        if (intervention.EstGratuite)
        {
            sb.AppendLine("*** INTERVENTION GRATUITE (SOUS GARANTIE) ***");
            return sb.ToString();
        }

        sb.AppendLine("DÉTAIL DE LA FACTURATION:");
        sb.AppendLine();

        if (intervention.PiecesUtilisees != null && intervention.PiecesUtilisees.Any())
        {
            sb.AppendLine("Pièces détachées:");
            foreach (var piece in intervention.PiecesUtilisees)
            {
                sb.AppendLine($"  - Pièce #{piece.PieceDetacheeId}: {piece.Quantite} x {piece.PrixUnitaire:C} = {piece.SousTotal:C}");
            }
            sb.AppendLine($"  Sous-total pièces: {intervention.PiecesUtilisees.Sum(p => p.SousTotal):C}");
            sb.AppendLine();
        }

        if (intervention.MontantMainOeuvre.HasValue && intervention.MontantMainOeuvre > 0)
        {
            sb.AppendLine($"Main d'œuvre: {intervention.MontantMainOeuvre:C}");
            sb.AppendLine();
        }

        sb.AppendLine($"MONTANT TOTAL: {intervention.MontantTotal:C}");

        if (!string.IsNullOrWhiteSpace(intervention.Commentaire))
        {
            sb.AppendLine();
            sb.AppendLine($"Commentaire: {intervention.Commentaire}");
        }

        return sb.ToString();
    }

    public async Task<byte[]> GenererFacturePdfAsync(int interventionId)
    {
        var intervention = await _context.Interventions
            .Include(i => i.PiecesUtilisees)
            .Include(i => i.Technicien)
            .FirstOrDefaultAsync(i => i.Id == interventionId);

        if (intervention == null)
            throw new KeyNotFoundException("Intervention non trouvée");

        try
        {
            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(50);
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Header().Element(c => ComposeHeader(c, "FACTURE"));
                    page.Content().Element(c => ComposeFactureContent(c, intervention));
                    page.Footer().Element(ComposeFooter);
                });
            });

            return document.GeneratePdf();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la génération de la facture PDF pour l'intervention {InterventionId}", interventionId);
            throw;
        }
    }

    public async Task<byte[]> GenererRapportInterventionPdfAsync(int interventionId)
    {
        var intervention = await _context.Interventions
            .Include(i => i.PiecesUtilisees)
            .Include(i => i.Technicien)
            .FirstOrDefaultAsync(i => i.Id == interventionId);

        if (intervention == null)
            throw new KeyNotFoundException("Intervention non trouvée");

        try
        {
            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(50);
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Header().Element(c => ComposeHeader(c, "RAPPORT D'INTERVENTION"));
                    page.Content().Element(c => ComposeRapportContent(c, intervention));
                    page.Footer().Element(ComposeFooter);
                });
            });

            return document.GeneratePdf();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la génération du rapport PDF pour l'intervention {InterventionId}", interventionId);
            throw;
        }
    }

    public async Task<byte[]> GenererRapportMensuelPdfAsync(int mois, int annee)
    {
        var startDate = new DateTime(annee, mois, 1);
        var endDate = startDate.AddMonths(1);

        var interventions = await _context.Interventions
            .Include(i => i.PiecesUtilisees)
            .Include(i => i.Technicien)
            .Where(i => i.DateIntervention >= startDate && i.DateIntervention < endDate)
            .OrderBy(i => i.DateIntervention)
            .ToListAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(30);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Element(c => ComposeHeader(c, $"RAPPORT MENSUEL - {startDate:MMMM yyyy}"));
                page.Content().Element(c => ComposeRapportMensuelContent(c, interventions, startDate));
                page.Footer().Element(ComposeFooter);
            });
        });

        return document.GeneratePdf();
    }

    private void ComposeHeader(IContainer container, string title)
    {
        container.Column(column =>
        {
            // En-tête avec branding amélioré
            column.Item().Background(Colors.Blue.Darken3).Padding(20).Row(row =>
            {
                row.RelativeItem().Column(col =>
                {
                    col.Item().Text("🔧 SAV FLASH").FontSize(24).Bold().FontColor(Colors.White);
                    col.Item().Text("Service Après-Vente Professionnel").FontSize(10).FontColor(Colors.Blue.Lighten3);
                    col.Item().PaddingTop(5);
                    col.Item().Text("✉ contact@savflash.com | 📞 +33 1 23 45 67 89").FontSize(8).FontColor(Colors.Blue.Lighten2);
                    col.Item().Text("🏢 123 Avenue des Technologies, 75001 Paris").FontSize(8).FontColor(Colors.Blue.Lighten2);
                });

                row.ConstantItem(30);

                row.RelativeItem().Width(200).Column(col =>
                {
                    col.Item().AlignRight().Text(title).FontSize(16).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(5).AlignRight().Text($"Généré le {DateTime.Now:dd/MM/yyyy à HH:mm}").FontSize(8).FontColor(Colors.Blue.Lighten2);
                });
            });

            // Barre de séparation élégante
            column.Item().Height(3).Background(Colors.Orange.Medium);

            column.Item().PaddingBottom(30);
        });
    }

    private void ComposeFooter(IContainer container)
    {
        container.Background(Colors.Grey.Lighten4).Padding(15).Column(col =>
        {
            col.Item().AlignCenter().Text("Page 1 sur 1").FontSize(9).FontColor(Colors.Grey.Darken1);

            col.Item().PaddingTop(5).AlignCenter().Text("Document généré automatiquement par le système SAV Flash")
                .FontSize(8).FontColor(Colors.Grey.Darken2);

            col.Item().PaddingTop(3).AlignCenter().Text("Merci pour votre confiance • www.savflash.com")
                .FontSize(8).FontColor(Colors.Blue.Darken1).Bold();
        });
    }

    private void ComposeFactureContent(IContainer container, Intervention intervention)
    {
        container.Column(col =>
        {
            // En-tête de la facture avec design moderne
            col.Item().Background(Colors.Blue.Darken1).Padding(20).Column(headerCol =>
            {
                headerCol.Item().Text("FACTURE D'INTERVENTION").FontSize(20).Bold().FontColor(Colors.White);
                headerCol.Item().PaddingTop(10).Row(row =>
                {
                    row.RelativeItem().Column(c =>
                    {
                        c.Item().Text($"N° Facture: FAC-{intervention.Id:D6}").FontSize(12).FontColor(Colors.White);
                        c.Item().PaddingTop(5).Text($"N° Intervention: INT-{intervention.Id:D6}").FontSize(10).FontColor(Colors.Blue.Lighten2);
                        c.Item().PaddingTop(3).Text($"N° Réclamation: REC-{intervention.ReclamationId:D6}").FontSize(10).FontColor(Colors.Blue.Lighten2);
                    });
                    row.RelativeItem().AlignRight().Column(c =>
                    {
                        c.Item().Text($"Date d'émission: {DateTime.Now:dd/MM/yyyy}").FontSize(10).FontColor(Colors.White);
                        c.Item().PaddingTop(5).Text($"Date intervention: {intervention.DateIntervention:dd/MM/yyyy}").FontSize(10).FontColor(Colors.Blue.Lighten2);
                        c.Item().PaddingTop(3).Text($"Statut: {intervention.Statut}").FontSize(10).FontColor(
                            intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Lighten2 :
                            intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Lighten2 :
                            Colors.Red.Lighten2);
                    });
                });
            });

            col.Item().PaddingVertical(20);

            // Section informations client et technicien
            col.Item().Row(row =>
            {
                // Informations client (à récupérer depuis la réclamation)
                row.RelativeItem().Background(Colors.Grey.Lighten4).Padding(15).Column(clientCol =>
                {
                    clientCol.Item().Text("👤 INFORMATIONS CLIENT").FontSize(12).Bold().FontColor(Colors.Blue.Darken2);
                    clientCol.Item().PaddingTop(8).Text("Client associé à la réclamation").FontSize(10).FontColor(Colors.Grey.Darken1);
                    clientCol.Item().PaddingTop(5).Text($"Réclamation N°: {intervention.ReclamationId}").FontSize(10);
                });

                row.ConstantItem(15);

                // Informations technicien
                row.RelativeItem().Background(Colors.Blue.Lighten4).Padding(15).Column(techCol =>
                {
                    techCol.Item().Text("🔧 TECHNICIEN INTERVENANT").FontSize(12).Bold().FontColor(Colors.Blue.Darken2);
                    techCol.Item().PaddingTop(8);
                    if (intervention.Technicien != null)
                    {
                        techCol.Item().Text($"{intervention.Technicien.Prenom} {intervention.Technicien.Nom}").FontSize(11).Bold();
                        techCol.Item().PaddingTop(3).Text($"Spécialité: {intervention.Technicien.Specialite}").FontSize(9);
                        techCol.Item().PaddingTop(2).Text($"📧 {intervention.Technicien.Email}").FontSize(9);
                        techCol.Item().PaddingTop(1).Text($"📞 {intervention.Technicien.Telephone}").FontSize(9);
                    }
                    else
                    {
                        techCol.Item().Text(intervention.TechnicienNom).FontSize(11).Bold();
                    }
                });
            });

            col.Item().PaddingVertical(20);

            // Vérification si intervention gratuite
            if (intervention.EstGratuite)
            {
                col.Item().Background(Colors.Green.Lighten3).Border(2).BorderColor(Colors.Green.Medium).Padding(20).Column(gratuitCol =>
                {
                    gratuitCol.Item().AlignCenter().Text("🎉 INTERVENTION GRATUITE SOUS GARANTIE").FontSize(16).Bold().FontColor(Colors.Green.Darken2);
                    gratuitCol.Item().PaddingTop(10).AlignCenter().Text("Cette intervention est couverte par la garantie du produit.").FontSize(11).FontColor(Colors.Green.Darken1);
                    gratuitCol.Item().PaddingTop(5).AlignCenter().Text("Aucun frais n'est facturé au client.").FontSize(10).FontColor(Colors.Grey.Darken1);
                });
            }
            else
            {
                // Section détaillée des prestations
                col.Item().Text("📋 DÉTAIL DES PRESTATIONS").FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                col.Item().PaddingTop(10);

                // Main d'œuvre
                if (intervention.MontantMainOeuvre.HasValue && intervention.MontantMainOeuvre > 0)
                {
                    col.Item().Background(Colors.Orange.Lighten4).Border(1).BorderColor(Colors.Orange.Lighten1).Padding(15).Row(mainOeuvreRow =>
                    {
                        mainOeuvreRow.RelativeItem().Column(c =>
                        {
                            c.Item().Text("⚙️ MAIN D'ŒUVRE").FontSize(12).Bold().FontColor(Colors.Orange.Darken2);
                            c.Item().PaddingTop(5).Text("Prestation technique et dépannage").FontSize(10).FontColor(Colors.Grey.Darken1);
                        });
                        mainOeuvreRow.RelativeItem().AlignRight().Column(c =>
                        {
                            c.Item().Text($"{intervention.MontantMainOeuvre:C}").FontSize(16).Bold().FontColor(Colors.Orange.Darken2);
                        });
                    });
                    col.Item().PaddingBottom(10);
                }

                // Pièces détachées
                if (intervention.PiecesUtilisees?.Any() == true)
                {
                    col.Item().Text("🔧 PIÈCES DÉTACHÉES UTILISÉES").FontSize(12).Bold().FontColor(Colors.Blue.Darken2);
                    col.Item().PaddingTop(5);

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.RelativeColumn(4); // Référence/Nom
                            cols.RelativeColumn(1); // Quantité
                            cols.RelativeColumn(1); // Prix unitaire
                            cols.RelativeColumn(1); // Total
                        });

                        table.Header(header =>
                        {
                            header.Cell().Background(Colors.Blue.Darken2).Padding(8).Text("Pièce").FontColor(Colors.White).FontSize(10).Bold();
                            header.Cell().Background(Colors.Blue.Darken2).Padding(8).Text("Qté").FontColor(Colors.White).FontSize(10).Bold();
                            header.Cell().Background(Colors.Blue.Darken2).Padding(8).Text("Prix U.").FontColor(Colors.White).FontSize(10).Bold();
                            header.Cell().Background(Colors.Blue.Darken2).Padding(8).Text("Total").FontColor(Colors.White).FontSize(10).Bold();
                        });

                        foreach (var piece in intervention.PiecesUtilisees)
                        {
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"Pièce #{piece.PieceDetacheeId}").FontSize(9);
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text(piece.Quantite.ToString()).FontSize(9);
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"{piece.PrixUnitaire:C}").FontSize(9);
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"{piece.SousTotal:C}").FontSize(9).Bold();
                        }
                    });

                    col.Item().PaddingBottom(15);
                }

                // Résumé financier avec design amélioré
                col.Item().Background(Colors.Blue.Lighten4).Border(2).BorderColor(Colors.Blue.Medium).Padding(20).Column(summaryCol =>
                {
                    summaryCol.Item().Text("💰 RÉSUMÉ FINANCIER").FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                    summaryCol.Item().PaddingTop(15);

                    if (intervention.PiecesUtilisees?.Any() == true)
                    {
                        summaryCol.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Sous-total pièces détachées:").FontSize(11);
                            r.RelativeItem().AlignRight().Text($"{intervention.PiecesUtilisees.Sum(p => p.SousTotal):C}").FontSize(11).Bold();
                        });
                        summaryCol.Item().PaddingBottom(5);
                    }

                    if (intervention.MontantMainOeuvre.HasValue && intervention.MontantMainOeuvre > 0)
                    {
                        summaryCol.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Main d'œuvre:").FontSize(11);
                            r.RelativeItem().AlignRight().Text($"{intervention.MontantMainOeuvre:C}").FontSize(11).Bold();
                        });
                        summaryCol.Item().PaddingBottom(10);
                    }

                    summaryCol.Item().BorderTop(2).BorderColor(Colors.Blue.Darken1).PaddingTop(10).Row(totalRow =>
                    {
                        totalRow.RelativeItem().Text("💳 MONTANT TOTAL TTC:").FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                        totalRow.RelativeItem().AlignRight().Text($"{intervention.MontantTotal:C}").FontSize(18).Bold().FontColor(Colors.Green.Darken2);
                    });
                });
            }

            // Commentaire de l'intervention
            if (!string.IsNullOrWhiteSpace(intervention.Commentaire))
            {
                col.Item().PaddingTop(25);
                col.Item().Background(Colors.Grey.Lighten4).Border(1).BorderColor(Colors.Grey.Lighten1).Padding(15).Column(commentCol =>
                {
                    commentCol.Item().Text("📝 COMMENTAIRE DE L'INTERVENTION").FontSize(12).Bold().FontColor(Colors.Grey.Darken2);
                    commentCol.Item().PaddingTop(8).Text(intervention.Commentaire).FontSize(10).FontColor(Colors.Grey.Darken1);
                });
            }

            // Note de bas de page
            col.Item().PaddingTop(30);
            col.Item().Background(Colors.Yellow.Lighten4).Border(1).BorderColor(Colors.Yellow.Medium).Padding(12).Column(noteCol =>
            {
                noteCol.Item().Text("⚠️ INFORMATION IMPORTANTE").FontSize(11).Bold().FontColor(Colors.Orange.Darken2);
                noteCol.Item().PaddingTop(5).Text("Cette facture est établie pour services rendus. Le règlement peut s'effectuer par virement bancaire, chèque ou espèces.").FontSize(9).FontColor(Colors.Grey.Darken1);
            });
        });
    }

    private void ComposeRapportContent(IContainer container, Intervention intervention)
    {
        container.Column(col =>
        {
            // En-tête du rapport avec design moderne
            col.Item().Background(Colors.Green.Darken1).Padding(20).Column(headerCol =>
            {
                headerCol.Item().Text("RAPPORT D'INTERVENTION TECHNIQUE").FontSize(20).Bold().FontColor(Colors.White);
                headerCol.Item().PaddingTop(10).Row(row =>
                {
                    row.RelativeItem().Column(c =>
                    {
                        c.Item().Text($"N° Rapport: RAP-{intervention.Id:D6}").FontSize(12).FontColor(Colors.White);
                        c.Item().PaddingTop(5).Text($"N° Intervention: INT-{intervention.Id:D6}").FontSize(10).FontColor(Colors.Green.Lighten2);
                        c.Item().PaddingTop(3).Text($"N° Réclamation: REC-{intervention.ReclamationId:D6}").FontSize(10).FontColor(Colors.Green.Lighten2);
                    });
                    row.RelativeItem().AlignRight().Column(c =>
                    {
                        c.Item().Text($"Date intervention: {intervention.DateIntervention:dd/MM/yyyy}").FontSize(10).FontColor(Colors.White);
                        c.Item().PaddingTop(5).Text($"Heure: {intervention.DateIntervention:HH:mm}").FontSize(10).FontColor(Colors.Green.Lighten2);
                        c.Item().PaddingTop(3).Text($"Statut: {intervention.Statut}").FontSize(10).FontColor(
                            intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Lighten2 :
                            intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Lighten2 :
                            Colors.Red.Lighten2);
                    });
                });
            });

            col.Item().PaddingVertical(20);

            // Section informations client et technicien
            col.Item().Row(row =>
            {
                // Informations client
                row.RelativeItem().Background(Colors.Grey.Lighten4).Padding(15).Column(clientCol =>
                {
                    clientCol.Item().Text("👤 INFORMATIONS CLIENT").FontSize(12).Bold().FontColor(Colors.Green.Darken2);
                    clientCol.Item().PaddingTop(8).Text("Client associé à la réclamation").FontSize(10).FontColor(Colors.Grey.Darken1);
                    clientCol.Item().PaddingTop(5).Text($"Réclamation N°: {intervention.ReclamationId}").FontSize(10);
                });

                row.ConstantItem(15);

                // Informations technicien
                row.RelativeItem().Background(Colors.Green.Lighten4).Padding(15).Column(techCol =>
                {
                    techCol.Item().Text("🔧 TECHNICIEN INTERVENANT").FontSize(12).Bold().FontColor(Colors.Green.Darken2);
                    techCol.Item().PaddingTop(8);
                    if (intervention.Technicien != null)
                    {
                        techCol.Item().Text($"{intervention.Technicien.Prenom} {intervention.Technicien.Nom}").FontSize(11).Bold();
                        techCol.Item().PaddingTop(3).Text($"Spécialité: {intervention.Technicien.Specialite}").FontSize(9);
                        techCol.Item().PaddingTop(2).Text($"📧 {intervention.Technicien.Email}").FontSize(9);
                        techCol.Item().PaddingTop(1).Text($"📞 {intervention.Technicien.Telephone}").FontSize(9);
                    }
                    else
                    {
                        techCol.Item().Text(intervention.TechnicienNom).FontSize(11).Bold();
                    }
                });
            });

            col.Item().PaddingVertical(20);

            // Section diagnostic et réparation
            col.Item().Text("🔍 DIAGNOSTIC ET RÉPARATION").FontSize(14).Bold().FontColor(Colors.Green.Darken2);
            col.Item().PaddingTop(10);

            // Problème identifié
            if (!string.IsNullOrWhiteSpace(intervention.CommentairesTechnicien))
            {
                col.Item().Background(Colors.Red.Lighten4).Border(1).BorderColor(Colors.Red.Lighten1).Padding(15).Column(problemCol =>
                {
                    problemCol.Item().Text("🚨 PROBLÈME IDENTIFIÉ").FontSize(12).Bold().FontColor(Colors.Red.Darken2);
                    problemCol.Item().PaddingTop(8).Text(intervention.CommentairesTechnicien).FontSize(10).FontColor(Colors.Grey.Darken1);
                });
                col.Item().PaddingBottom(10);
            }

            // Solution appliquée
            if (!string.IsNullOrWhiteSpace(intervention.CommentairesTechnicien))
            {
                col.Item().Background(Colors.Blue.Lighten4).Border(1).BorderColor(Colors.Blue.Lighten1).Padding(15).Column(solutionCol =>
                {
                    solutionCol.Item().Text("✅ SOLUTION APPLIQUÉE").FontSize(12).Bold().FontColor(Colors.Blue.Darken2);
                    solutionCol.Item().PaddingTop(8).Text(intervention.CommentairesTechnicien).FontSize(10).FontColor(Colors.Grey.Darken1);
                });
                col.Item().PaddingBottom(10);
            }

            // Pièces utilisées (si applicable)
            if (intervention.PiecesUtilisees?.Any() == true)
            {
                col.Item().Text("🔧 PIÈCES UTILISÉES").FontSize(12).Bold().FontColor(Colors.Green.Darken2);
                col.Item().PaddingTop(5);

                col.Item().Table(table =>
                {
                    table.ColumnsDefinition(cols =>
                    {
                        cols.RelativeColumn(4); // Référence/Nom
                        cols.RelativeColumn(1); // Quantité
                        cols.RelativeColumn(1); // Prix unitaire
                        cols.RelativeColumn(1); // Total
                    });

                    table.Header(header =>
                    {
                        header.Cell().Background(Colors.Green.Darken2).Padding(8).Text("Pièce").FontColor(Colors.White).FontSize(10).Bold();
                        header.Cell().Background(Colors.Green.Darken2).Padding(8).Text("Qté").FontColor(Colors.White).FontSize(10).Bold();
                        header.Cell().Background(Colors.Green.Darken2).Padding(8).Text("Prix U.").FontColor(Colors.White).FontSize(10).Bold();
                        header.Cell().Background(Colors.Green.Darken2).Padding(8).Text("Total").FontColor(Colors.White).FontSize(10).Bold();
                    });

                    foreach (var piece in intervention.PiecesUtilisees)
                    {
                        table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"Pièce #{piece.PieceDetacheeId}").FontSize(9);
                        table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text(piece.Quantite.ToString()).FontSize(9);
                        table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"{piece.PrixUnitaire:C}").FontSize(9);
                        table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text($"{piece.SousTotal:C}").FontSize(9).Bold();
                    }
                });

                col.Item().PaddingBottom(15);
            }

            // Temps passé et commentaires
            col.Item().Row(row =>
            {
                // Temps passé
                row.RelativeItem().Background(Colors.Orange.Lighten4).Border(1).BorderColor(Colors.Orange.Lighten1).Padding(15).Column(timeCol =>
                {
                    timeCol.Item().Text("⏱️ TEMPS PASSÉ").FontSize(12).Bold().FontColor(Colors.Orange.Darken2);
                    timeCol.Item().PaddingTop(8);
                    if (intervention.DureeEstimee.HasValue)
                    {
                        timeCol.Item().Text($"{intervention.DureeEstimee.Value.TotalHours:F1} heures").FontSize(14).Bold();
                        timeCol.Item().PaddingTop(3).Text($"({intervention.DureeEstimee.Value.TotalMinutes:F0} minutes)").FontSize(9).FontColor(Colors.Grey.Darken1);
                    }
                    else
                    {
                        timeCol.Item().Text("Non spécifié").FontSize(11).FontColor(Colors.Grey.Darken1);
                    }
                });

                row.ConstantItem(15);

                // Statut final
                row.RelativeItem().Background(
                    intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Lighten4 :
                    intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Lighten4 :
                    Colors.Red.Lighten4
                ).Border(1).BorderColor(
                    intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Lighten1 :
                    intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Lighten1 :
                    Colors.Red.Lighten1
                ).Padding(15).Column(statusCol =>
                {
                    statusCol.Item().Text("📊 STATUT FINAL").FontSize(12).Bold().FontColor(
                        intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Darken2 :
                        intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Darken2 :
                        Colors.Red.Darken2
                    );
                    statusCol.Item().PaddingTop(8).Text(intervention.Statut.ToString()).FontSize(14).Bold().FontColor(
                        intervention.Statut == InterventionStatut.Terminee ? Colors.Green.Darken2 :
                        intervention.Statut == InterventionStatut.EnCours ? Colors.Orange.Darken2 :
                        Colors.Red.Darken2
                    );
                });
            });

            // Commentaire détaillé
            if (!string.IsNullOrWhiteSpace(intervention.Commentaire))
            {
                col.Item().PaddingTop(20);
                col.Item().Background(Colors.Grey.Lighten4).Border(1).BorderColor(Colors.Grey.Lighten1).Padding(15).Column(commentCol =>
                {
                    commentCol.Item().Text("📝 COMMENTAIRE TECHNIQUE DÉTAILLÉ").FontSize(12).Bold().FontColor(Colors.Grey.Darken2);
                    commentCol.Item().PaddingTop(8).Text(intervention.Commentaire).FontSize(10).FontColor(Colors.Grey.Darken1);
                });
            }

            // Section recommandations
            col.Item().PaddingTop(25);
            col.Item().Background(Colors.Yellow.Lighten4).Border(1).BorderColor(Colors.Yellow.Medium).Padding(15).Column(recoCol =>
            {
                recoCol.Item().Text("💡 RECOMMANDATIONS").FontSize(12).Bold().FontColor(Colors.Orange.Darken2);
                recoCol.Item().PaddingTop(8).Text("• Vérifiez régulièrement le bon fonctionnement de l'appareil").FontSize(9).FontColor(Colors.Grey.Darken1);
                recoCol.Item().PaddingTop(3).Text("• En cas de problème récurrent, contactez notre service technique").FontSize(9).FontColor(Colors.Grey.Darken1);
                recoCol.Item().PaddingTop(3).Text("• Conservez ce rapport pour toute réclamation future").FontSize(9).FontColor(Colors.Grey.Darken1);
            });

            // Signature du technicien
            col.Item().PaddingTop(30);
            col.Item().Row(signatureRow =>
            {
                signatureRow.RelativeItem().Column(sigCol =>
                {
                    sigCol.Item().Text("_______________________________").FontSize(10);
                    sigCol.Item().PaddingTop(5).Text("Signature du technicien").FontSize(9).FontColor(Colors.Grey.Darken1);
                    if (intervention.Technicien != null)
                    {
                        sigCol.Item().PaddingTop(2).Text($"{intervention.Technicien.Prenom} {intervention.Technicien.Nom}").FontSize(10).Bold();
                    }
                    else
                    {
                        sigCol.Item().PaddingTop(2).Text(intervention.TechnicienNom).FontSize(10).Bold();
                    }
                });

                signatureRow.RelativeItem().AlignRight().Column(dateCol =>
                {
                    dateCol.Item().Text("_______________________________").FontSize(10);
                    dateCol.Item().PaddingTop(5).Text("Date").FontSize(9).FontColor(Colors.Grey.Darken1);
                    dateCol.Item().PaddingTop(2).Text(DateTime.Now.ToString("dd/MM/yyyy")).FontSize(10).Bold();
                });
            });
        });
    }

    private void ComposeRapportMensuelContent(IContainer container, List<Intervention> interventions, DateTime mois)
    {
        container.Column(col =>
        {
            // Statistiques
            col.Item().Row(row =>
            {
                row.RelativeItem().Background(Colors.Blue.Lighten4).Padding(10).Column(c =>
                {
                    c.Item().Text("Total interventions").FontSize(10);
                    c.Item().Text(interventions.Count.ToString()).FontSize(24).Bold();
                });
                row.ConstantItem(10);
                row.RelativeItem().Background(Colors.Green.Lighten4).Padding(10).Column(c =>
                {
                    c.Item().Text("Terminées").FontSize(10);
                    c.Item().Text(interventions.Count(i => i.Statut == InterventionStatut.Terminee).ToString()).FontSize(24).Bold();
                });
                row.ConstantItem(10);
                row.RelativeItem().Background(Colors.Orange.Lighten4).Padding(10).Column(c =>
                {
                    c.Item().Text("En cours").FontSize(10);
                    c.Item().Text(interventions.Count(i => i.Statut == InterventionStatut.EnCours).ToString()).FontSize(24).Bold();
                });
                row.ConstantItem(10);
                row.RelativeItem().Background(Colors.Grey.Lighten3).Padding(10).Column(c =>
                {
                    c.Item().Text("Chiffre d'affaires").FontSize(10);
                    c.Item().Text($"{interventions.Sum(i => i.MontantTotal):C}").FontSize(20).Bold();
                });
            });

            col.Item().PaddingVertical(20);

            // Tableau détaillé
            col.Item().Table(table =>
            {
                table.ColumnsDefinition(cols =>
                {
                    cols.ConstantColumn(50);
                    cols.ConstantColumn(80);
                    cols.RelativeColumn(2);
                    cols.RelativeColumn(1);
                    cols.ConstantColumn(80);
                    cols.ConstantColumn(80);
                });

                table.Header(header =>
                {
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("N°").FontColor(Colors.White);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Date").FontColor(Colors.White);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Technicien").FontColor(Colors.White);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Statut").FontColor(Colors.White);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Garantie").FontColor(Colors.White);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Montant").FontColor(Colors.White);
                });

                foreach (var intervention in interventions)
                {
                    var bgColor = intervention.Statut == InterventionStatut.Terminee ? Colors.White : Colors.Orange.Lighten5;
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(intervention.Id.ToString());
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(intervention.DateIntervention.ToString("dd/MM/yyyy"));
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(intervention.Technicien != null ? $"{intervention.Technicien.Prenom} {intervention.Technicien.Nom}" : intervention.TechnicienNom);
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(intervention.Statut.ToString());
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(intervention.EstGratuite ? "Oui" : "Non");
                    table.Cell().Background(bgColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text($"{intervention.MontantTotal:C}");
                }
            });
        });
    }
}


