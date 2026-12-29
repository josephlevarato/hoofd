using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Hoofd.Data.Migrations;

/// <inheritdoc />
public partial class _20261229154826_AddInterest : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "interests",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                name = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_interests", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "horse_interest",
            columns: table => new
            {
                horses_id = table.Column<string>(type: "text", nullable: false),
                interests_id = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_horse_interest", x => new { x.horses_id, x.interests_id });
                table.ForeignKey(
                    name: "fk_horse_interest_interests_interests_id",
                    column: x => x.interests_id,
                    principalTable: "interests",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "fk_horse_interest_users_horses_id",
                    column: x => x.horses_id,
                    principalTable: "horses",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "ix_horse_interest_interests_id",
            table: "horse_interest",
            column: "interests_id");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "horse_interest");

        migrationBuilder.DropTable(
            name: "interests");
    }
}
