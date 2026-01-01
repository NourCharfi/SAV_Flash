using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SAV_Flash.Clients.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddNumeroFactureAndFacturesMapping : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "NumeroFacture",
                table: "ArticlesAchetes",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            // La table Factures existe déjà dans la base de données
            // On ne la crée pas, on la mappe seulement via le DbContext
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "NumeroFacture",
                table: "ArticlesAchetes");
        }
    }
}
