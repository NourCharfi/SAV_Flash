using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SAV_Flash.Clients.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveNumeroFactureAndFacturesClients : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "FacturesClients");

            migrationBuilder.DropColumn(
                name: "NumeroFacture",
                table: "ArticlesAchetes");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "NumeroFacture",
                table: "ArticlesAchetes",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "FacturesClients",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ClientId = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DateFacture = table.Column<DateTime>(type: "datetime2", nullable: false),
                    MontantTotal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NumeroFacture = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Statut = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FacturesClients", x => x.Id);
                    table.ForeignKey(
                        name: "FK_FacturesClients_Clients_ClientId",
                        column: x => x.ClientId,
                        principalTable: "Clients",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_FacturesClients_ClientId",
                table: "FacturesClients",
                column: "ClientId");

            migrationBuilder.CreateIndex(
                name: "IX_FacturesClients_NumeroFacture",
                table: "FacturesClients",
                column: "NumeroFacture",
                unique: true);
        }
    }
}
