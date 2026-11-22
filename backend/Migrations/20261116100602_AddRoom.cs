using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddRoom : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Database dựng từ script SQL cũ đặt tên khóa ngoại và index khác với EF (fk_theater_showtime),
            // nên phải tra tên thực tế thay vì dùng tên cố định
            migrationBuilder.Sql(@"
                SET @fk := (
                    SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'showtime'
                      AND COLUMN_NAME = 'theater_id' AND REFERENCED_TABLE_NAME = 'theater'
                    LIMIT 1);
                SET @ddl := IF(@fk IS NULL, 'SELECT 1',
                    CONCAT('ALTER TABLE `showtime` DROP FOREIGN KEY `', @fk, '`'));
                PREPARE stmt FROM @ddl;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;");

            migrationBuilder.Sql(@"
                SET @idx := (
                    SELECT INDEX_NAME FROM information_schema.STATISTICS
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'showtime'
                      AND COLUMN_NAME = 'theater_id' AND SEQ_IN_INDEX = 1 AND INDEX_NAME <> 'PRIMARY'
                    LIMIT 1);
                SET @ddl := IF(@idx IS NULL,
                    'CREATE INDEX `IX_showtime_room_id` ON `showtime` (`theater_id`)',
                    CONCAT('ALTER TABLE `showtime` RENAME INDEX `', @idx, '` TO `IX_showtime_room_id`'));
                PREPARE stmt FROM @ddl;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;");

            migrationBuilder.CreateTable(
                name: "room",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    theater_id = table.Column<long>(type: "bigint", nullable: false),
                    name = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    row_count = table.Column<int>(type: "int", nullable: false),
                    seats_per_row = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_room", x => x.id);
                    table.ForeignKey(
                        name: "FK_room_theater_theater_id",
                        column: x => x.theater_id,
                        principalTable: "theater",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "unique_room_name",
                table: "room",
                columns: new[] { "theater_id", "name" },
                unique: true);

            // Mỗi rạp đang có được chuyển thành một phòng mặc định để giữ lại các suất chiếu cũ
            migrationBuilder.Sql(@"
                INSERT INTO room (theater_id, name, row_count, seats_per_row)
                SELECT id, 'Phòng 1', LEAST(26, GREATEST(1, CEILING(capacity / 10))), 10
                FROM theater;");

            migrationBuilder.RenameColumn(
                name: "theater_id",
                table: "showtime",
                newName: "room_id");

            migrationBuilder.Sql(@"
                UPDATE showtime s
                JOIN room r ON r.theater_id = s.room_id
                SET s.room_id = r.id;");

            migrationBuilder.DropColumn(
                name: "capacity",
                table: "theater");

            migrationBuilder.AddForeignKey(
                name: "FK_showtime_room_room_id",
                table: "showtime",
                column: "room_id",
                principalTable: "room",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_showtime_room_room_id",
                table: "showtime");

            migrationBuilder.AddColumn<int>(
                name: "capacity",
                table: "theater",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql(@"
                UPDATE theater t
                SET t.capacity = (
                    SELECT COALESCE(SUM(r.row_count * r.seats_per_row), 0)
                    FROM room r
                    WHERE r.theater_id = t.id);");

            migrationBuilder.Sql(@"
                UPDATE showtime s
                JOIN room r ON r.id = s.room_id
                SET s.room_id = r.theater_id;");

            migrationBuilder.RenameColumn(
                name: "room_id",
                table: "showtime",
                newName: "theater_id");

            migrationBuilder.RenameIndex(
                name: "IX_showtime_room_id",
                table: "showtime",
                newName: "IX_showtime_theater_id");

            migrationBuilder.DropTable(
                name: "room");

            migrationBuilder.AddForeignKey(
                name: "FK_showtime_theater_theater_id",
                table: "showtime",
                column: "theater_id",
                principalTable: "theater",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
