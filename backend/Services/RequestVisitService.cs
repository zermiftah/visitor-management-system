using Microsoft.Data.SqlClient;
using VmsBackend.Configuration;
using VmsBackend.Interfaces;
using VmsBackend.Models.Entities;
using VmsBackend.Models.Requests;
using VmsBackend.Models.Responses;

namespace VmsBackend.Services;

public class RequestVisitService(
    DatabaseConfig dbConfig,
    AppConfig appConfig,
    IQrCodeService qrCodeService,
    ISftpService sftpService,
    ILogger<RequestVisitService> logger) : IRequestVisitService
{
    // ─── Create Visit Request ─────────────────────────────────────────────────

    public async Task<CreateRequestVisitResponse> CreateAsync(CreateRequestVisitRequest request)
    {
        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();

        // 1. Insert record
        var insertedId = await InsertRequestVisitAsync(conn, request);
        logger.LogInformation("Inserted request_visit with ID: {Id}", insertedId);

        // 2. Generate QR code buffer
        var qrBuffer = await qrCodeService.GenerateQrBufferAsync(insertedId.ToString());
        var filename = $"{insertedId}_formatted.png";

        // 3. Upload ke VPS via SFTP
        var publicUrl = await sftpService.UploadFileAsync(qrBuffer, filename);

        // 4. Update barcode_path di DB
        await UpdateBarcodePathAsync(conn, insertedId, publicUrl);

        return new CreateRequestVisitResponse
        {
            Id = insertedId,
            BarcodePath = publicUrl,
            QrBase64 = $"data:image/png;base64,{Convert.ToBase64String(qrBuffer)}"
        };
    }

    // ─── Paginated Query ──────────────────────────────────────────────────────

    public async Task<PaginatedResponse<RequestVisit>> GetPaginatedAsync(PaginatedRequestVisitRequest request)
    {
        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();

        var (whereClause, parameters) = BuildWhereClause(request);
        var offset = (request.Page - 1) * request.Limit;

        var total = await GetTotalCountAsync(conn, whereClause, parameters);
        var data = await GetPagedDataAsync(conn, whereClause, parameters, offset, request.Limit);

        var totalPages = (int)Math.Ceiling((double)total / request.Limit);

        return new PaginatedResponse<RequestVisit>
        {
            Success = true,
            Message = "Data request visit berhasil diambil",
            Data = data,
            Pagination = new PaginationMeta
            {
                CurrentPage = request.Page,
                TotalPages = totalPages,
                TotalData = total,
                Limit = request.Limit,
                HasNextPage = request.Page < totalPages
            }
        };
    }

    public async Task<IEnumerable<RequestVisit>> GetPaginatedRawAsync(PaginatedRequestVisitRequest request)
    {
        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();

        var (whereClause, parameters) = BuildWhereClause(request);
        var offset = (request.Page - 1) * request.Limit;

        return await GetPagedDataAsync(conn, whereClause, parameters, offset, request.Limit);
    }

    // ─── Get By ID ────────────────────────────────────────────────────────────

    public async Task<RequestVisit?> GetByIdAsync(string id)
    {
        const string query = """
            SELECT * FROM [dbo].[request_visit]
            WHERE LOWER([id]) = LOWER(@id)
            """;

        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@id", id.Trim());

        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;

        return MapRequestVisit(reader);
    }

    // ─── Check In / Out ───────────────────────────────────────────────────────

    public async Task<CheckInOutResponse> UpdateCheckInOutAsync(
        string id, string type, string security, string photoPath)
    {
        if (type != "in" && type != "out")
            throw new ArgumentException("Type harus bernilai 'in' atau 'out'");

        var (updateColumn, photoColumn, statusValue) = type == "in"
            ? ("in_date", "photo_checkin", "Approve In")
            : ("out_date", "photo_checkout", "Approve Out");

        var updateQuery = $"""
            UPDATE [dbo].[request_visit]
            SET {updateColumn} = GETDATE(),
                {photoColumn} = @photoPath,
                reques_status = @status,
                security = @security
            WHERE id = @id
            """;

        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();

        await using var cmd = new SqlCommand(updateQuery, conn);
        cmd.Parameters.AddWithValue("@id", Guid.Parse(id));
        cmd.Parameters.AddWithValue("@photoPath", photoPath);
        cmd.Parameters.AddWithValue("@status", statusValue);
        cmd.Parameters.AddWithValue("@security", security);

        var affected = await cmd.ExecuteNonQueryAsync();
        if (affected == 0)
            throw new KeyNotFoundException($"Data dengan id {id} tidak ditemukan");

        // Jika checkout: hapus barcode dari DB (file fisik tidak ada di .NET server, ada di VPS)
        if (type == "out")
            await ClearBarcodePathAsync(conn, id);

        var photoUrl = $"{appConfig.PhotoBaseUrl}{photoPath}";
        logger.LogInformation("Check {Type} berhasil untuk ID: {Id}", type, id);

        return new CheckInOutResponse { PhotoPath = photoPath, PhotoUrl = photoUrl };
    }

    // ─── Private: SQL Helpers ─────────────────────────────────────────────────

    private static async Task<Guid> InsertRequestVisitAsync(SqlConnection conn, CreateRequestVisitRequest r)
    {
        const string query = """
            INSERT INTO [dbo].[request_visit] (
                request_date, reques_status, nik, nama, no_telp, nama_perusahaan,
                department, no_plat, jenis_kendaraan, dept_dituju, pic_dituju,
                keterangan_kunjungan, date_visit_start, date_visit_end, visit_type, total_visitor_group
            )
            OUTPUT INSERTED.id
            VALUES (
                GETDATE(), 'pending', @nik, @nama, @no_telp, @nama_perusahaan,
                @department, @no_plat, @jenis_kendaraan, @dept_dituju, @pic_dituju,
                @keterangan_kunjungan, @date_visit_start, @date_visit_end, @visit_type, @total_visitor_group
            )
            """;

        await using var cmd = new SqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@nik", r.Nik);
        cmd.Parameters.AddWithValue("@nama", r.Nama);
        cmd.Parameters.AddWithValue("@no_telp", r.NoTelp);
        cmd.Parameters.AddWithValue("@nama_perusahaan", r.NamaPerusahaan);
        cmd.Parameters.AddWithValue("@department", r.Department);
        cmd.Parameters.AddWithValue("@no_plat", (object?)r.NoPlat ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@jenis_kendaraan", (object?)r.JenisKendaraan ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@dept_dituju", r.DeptDituju);
        cmd.Parameters.AddWithValue("@pic_dituju", r.PicDituju);
        cmd.Parameters.AddWithValue("@keterangan_kunjungan", r.KeteranganKunjungan);
        cmd.Parameters.AddWithValue("@date_visit_start", DateTime.Parse(r.DateVisitStart));
        cmd.Parameters.AddWithValue("@date_visit_end", DateTime.Parse(r.DateVisitEnd));
        cmd.Parameters.AddWithValue("@visit_type", (object?)r.VisitType ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@total_visitor_group", r.TotalVisitorGroup);

        var result = await cmd.ExecuteScalarAsync();
        return (Guid)result!;
    }

    private static async Task UpdateBarcodePathAsync(SqlConnection conn, Guid id, string path)
    {
        const string query = "UPDATE [dbo].[request_visit] SET barcode_path = @path WHERE id = @id";
        await using var cmd = new SqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@path", path);
        cmd.Parameters.AddWithValue("@id", id);
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task ClearBarcodePathAsync(SqlConnection conn, string id)
    {
        const string query = "UPDATE [dbo].[request_visit] SET barcode_path = NULL WHERE id = @id";
        await using var cmd = new SqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@id", Guid.Parse(id));
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task<int> GetTotalCountAsync(
        SqlConnection conn, string whereClause, Dictionary<string, object> parameters)
    {
        var query = $"SELECT COUNT(*) FROM [dbo].[request_visit] {whereClause}";
        await using var cmd = new SqlCommand(query, conn);
        AddParameters(cmd, parameters);
        return (int)(await cmd.ExecuteScalarAsync())!;
    }

    private static async Task<List<RequestVisit>> GetPagedDataAsync(
        SqlConnection conn, string whereClause, Dictionary<string, object> parameters, int offset, int limit)
    {
        var query = $"""
            SELECT * FROM (
                SELECT
                    [id],[request_date],[reques_status],[nik],[nama],[no_telp],[nama_perusahaan],
                    [department],[no_plat],[jenis_kendaraan],[dept_dituju],[pic_dituju],
                    [keterangan_kunjungan],[barcode_path],[in_date],[out_date],[security],
                    [date_visit_start],[date_visit_end],[visit_type],[total_visitor_group],
                    [photo_checkin],[photo_checkout],
                    ROW_NUMBER() OVER (ORDER BY [request_date] DESC) AS row_num
                FROM [dbo].[request_visit]
                {whereClause}
            ) AS temp
            WHERE row_num > {offset} AND row_num <= {offset + limit}
            """;

        await using var cmd = new SqlCommand(query, conn);
        AddParameters(cmd, parameters);

        var list = new List<RequestVisit>();
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            list.Add(MapRequestVisit(reader));

        return list;
    }

    // ─── Private: Where Clause Builder ────────────────────────────────────────

    private static (string whereClause, Dictionary<string, object> parameters) BuildWhereClause(
        PaginatedRequestVisitRequest request)
    {
        var where = "WHERE 1=1";
        var p = new Dictionary<string, object>();

        if (!string.IsNullOrEmpty(request.Status))
        {
            where += " AND [reques_status] = @status";
            p["@status"] = request.Status;
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            where += """
                 AND (
                    CAST([id] AS NVARCHAR(50)) LIKE @search OR
                    [nik] LIKE @search OR [nama] LIKE @search OR
                    [no_telp] LIKE @search OR [nama_perusahaan] LIKE @search OR
                    [department] LIKE @search OR [dept_dituju] LIKE @search OR
                    [pic_dituju] LIKE @search OR [visit_type] LIKE @search
                )
                """;
            p["@search"] = $"%{request.Search.Trim()}%";
        }

        if (!string.IsNullOrEmpty(request.RequestStartDate))
        {
            where += " AND CAST([request_date] AS DATE) >= @requestStartDate";
            p["@requestStartDate"] = DateTime.Parse(request.RequestStartDate);
        }

        if (!string.IsNullOrEmpty(request.RequestEndDate))
        {
            where += " AND CAST([request_date] AS DATE) <= @requestEndDate";
            p["@requestEndDate"] = DateTime.Parse(request.RequestEndDate);
        }

        if (!string.IsNullOrEmpty(request.InStartDate))
        {
            where += " AND CAST([in_date] AS DATE) >= @inStartDate";
            p["@inStartDate"] = DateTime.Parse(request.InStartDate);
        }

        if (!string.IsNullOrEmpty(request.InEndDate))
        {
            where += " AND CAST([in_date] AS DATE) <= @inEndDate";
            p["@inEndDate"] = DateTime.Parse(request.InEndDate);
        }

        if (!string.IsNullOrEmpty(request.VisitStartDate) && !string.IsNullOrEmpty(request.VisitEndDate))
        {
            where += " AND (CAST([date_visit_start] AS DATE) <= @visitEndDate AND CAST([date_visit_end] AS DATE) >= @visitStartDate)";
            p["@visitStartDate"] = DateTime.Parse(request.VisitStartDate);
            p["@visitEndDate"] = DateTime.Parse(request.VisitEndDate);
        }
        else if (!string.IsNullOrEmpty(request.VisitStartDate))
        {
            where += " AND CAST([date_visit_end] AS DATE) >= @visitStartDate";
            p["@visitStartDate"] = DateTime.Parse(request.VisitStartDate);
        }
        else if (!string.IsNullOrEmpty(request.VisitEndDate))
        {
            where += " AND CAST([date_visit_start] AS DATE) <= @visitEndDate";
            p["@visitEndDate"] = DateTime.Parse(request.VisitEndDate);
        }

        if (!string.IsNullOrEmpty(request.VisitType))
        {
            where += " AND [visit_type] = @visitType";
            p["@visitType"] = request.VisitType;
        }

        return (where, p);
    }

    private static void AddParameters(SqlCommand cmd, Dictionary<string, object> parameters)
    {
        foreach (var (key, value) in parameters)
            cmd.Parameters.AddWithValue(key, value);
    }

    // ─── Private: Reader Mapper ───────────────────────────────────────────────

    private static RequestVisit MapRequestVisit(SqlDataReader r)
    {
        T? Read<T>(string col) => r.IsDBNull(r.GetOrdinal(col)) ? default : (T)r.GetValue(r.GetOrdinal(col));

        return new RequestVisit
        {
            Id = r.GetGuid(r.GetOrdinal("id")),
            RequestDate = r.GetDateTime(r.GetOrdinal("request_date")),
            RequesStatus = Read<string>("reques_status") ?? "",
            Nik = Read<string>("nik") ?? "",
            Nama = Read<string>("nama") ?? "",
            NoTelp = Read<string>("no_telp") ?? "",
            NamaPerusahaan = Read<string>("nama_perusahaan") ?? "",
            Department = Read<string>("department") ?? "",
            NoPlat = Read<string>("no_plat"),
            JenisKendaraan = Read<string>("jenis_kendaraan"),
            DeptDituju = Read<string>("dept_dituju") ?? "",
            PicDituju = Read<string>("pic_dituju") ?? "",
            KeteranganKunjungan = Read<string>("keterangan_kunjungan") ?? "",
            BarcodePath = Read<string>("barcode_path"),
            InDate = Read<DateTime?>("in_date"),
            OutDate = Read<DateTime?>("out_date"),
            Security = Read<string>("security"),
            DateVisitStart = r.GetDateTime(r.GetOrdinal("date_visit_start")),
            DateVisitEnd = r.GetDateTime(r.GetOrdinal("date_visit_end")),
            VisitType = Read<string>("visit_type"),
            TotalVisitorGroup = Read<int>("total_visitor_group"),
            PhotoCheckin = Read<string>("photo_checkin"),
            PhotoCheckout = Read<string>("photo_checkout"),
        };
    }
}
