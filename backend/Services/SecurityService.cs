using Microsoft.Data.SqlClient;
using VmsBackend.Configuration;
using VmsBackend.Interfaces;
using VmsBackend.Models.Entities;

namespace VmsBackend.Services;

public class SecurityService(DatabaseConfig dbConfig, ILogger<SecurityService> logger)
    : ISecurityService
{
    public async Task<IEnumerable<Security>> GetAllAsync()
    {
        const string query = """
            SELECT [id], [nik], [nama]
            FROM [JX2GA].[dbo].[security]
            """;

        var securities = new List<Security>();

        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(query, conn);
        await using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            securities.Add(new Security
            {
                Id = reader.GetInt32(reader.GetOrdinal("id")),
                Nik = reader.GetString(reader.GetOrdinal("nik")),
                Nama = reader.GetString(reader.GetOrdinal("nama")),
            });
        }

        logger.LogInformation("Fetched {Count} security records", securities.Count);
        return securities;
    }
}
