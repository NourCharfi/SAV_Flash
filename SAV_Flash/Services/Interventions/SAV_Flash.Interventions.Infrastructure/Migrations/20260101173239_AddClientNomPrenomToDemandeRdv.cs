using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SAV_Flash.Interventions.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddClientNomPrenomToDemandeRdv : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ClientNom",
                table: "DemandesRdv",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ClientPrenom",
                table: "DemandesRdv",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClientNom",
                table: "DemandesRdv");

            migrationBuilder.DropColumn(
                name: "ClientPrenom",
                table: "DemandesRdv");
        }
    }
}
