using Microsoft.Data.SqlClient;
using VmsBackend.Configuration;
using VmsBackend.Interfaces;
using VmsBackend.Models.Entities;

namespace VmsBackend.Services;

public class DepartmentService(DatabaseConfig dbConfig, ILogger<DepartmentService> logger)
    : IDepartmentService
{
    public async Task<IEnumerable<Department>> GetAllAsync()
    {
        const string query = """
            SELECT [id], [nik], [nama], [dept], [no_hp]
            FROM [JX2GA].[dbo].[department]
            """;

        var departments = new List<Department>();

        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(query, conn);
        await using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            departments.Add(new Department
            {
                Id = reader.GetInt32(reader.GetOrdinal("id")),
                Nik = reader.GetString(reader.GetOrdinal("nik")),
                Nama = reader.GetString(reader.GetOrdinal("nama")),
                Dept = reader.GetString(reader.GetOrdinal("dept")),
                NoHp = reader.IsDBNull(reader.GetOrdinal("no_hp")) ? "" : reader.GetString(reader.GetOrdinal("no_hp")),
            });
        }

        logger.LogInformation("Fetched {Count} departments", departments.Count);
        return departments;
    }
}
