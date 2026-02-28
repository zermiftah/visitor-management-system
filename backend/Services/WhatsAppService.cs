using System.Text;
using System.Text.Json;
using Microsoft.Data.SqlClient;
using VmsBackend.Configuration;
using VmsBackend.Helpers;
using VmsBackend.Interfaces;
using VmsBackend.Models.Requests;
using VmsBackend.Models.Responses;

namespace VmsBackend.Services;

public class WhatsAppService(
    WhatsAppConfig config,
    DatabaseConfig dbConfig,
    IHttpClientFactory httpClientFactory,
    ILogger<WhatsAppService> logger) : IWhatsAppService
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower };

    // ─── Public Entry Point ───────────────────────────────────────────────────

    public async Task<SendWhatsAppResponse> SendVisitorNotificationAsync(SendWhatsAppRequest request)
    {
        logger.LogInformation("Processing WhatsApp send for visitor ID: {Id}", request.Id);

        var imageUrl = await GetBarcodeUrlAsync(request.Id);
        if (imageUrl is null)
            throw new InvalidOperationException("Barcode tidak ditemukan untuk visitor ini.");

        var v = request.VisitorData;

        string dateRangeStr;
        try
        {
            dateRangeStr = DateHelper.FormatDateRange(
                v.DateVisitStart is not null ? DateTime.Parse(v.DateVisitStart) : null,
                v.DateVisitEnd is not null ? DateTime.Parse(v.DateVisitEnd) : null);
        }
        catch
        {
            dateRangeStr = $"{v.DateVisitStart ?? "-"} s/d {v.DateVisitEnd ?? "-"}";
        }

        var visitorMessage = BuildSafe(() => WhatsAppMessageFormatter.FormatVisitorMessage(v),
            $"🎫 *VISITOR PASS*\n\nHalo {v.Nama ?? "Visitor"},\n\nPermintaan kunjungan Anda telah disetujui.\nID: {request.Id}");

        var gaMessage = BuildSafe(() => WhatsAppMessageFormatter.FormatGaNotification(v),
            $"🔔 *NOTIFIKASI VISITOR BARU*\n\nID: {request.Id}\nNama: {v.Nama ?? "-"}\nPerusahaan: {v.NamaPerusahaan ?? "-"}");

        var deptMessage = BuildSafe(() => WhatsAppMessageFormatter.FormatDeptNotification(v),
            $"🔔 *PEMBERITAHUAN KUNJUNGAN*\n\nVisitor: {v.Nama ?? "-"}\nPIC: {v.PicDituju ?? "-"}");

        var itMessage = WhatsAppMessageFormatter.FormatItNotification(v, request.NoTelpVisitor, dateRangeStr);

        var results = await SendAllMessagesAsync(
            request.NoTelpVisitor,
            request.NoTelpDept,
            visitorMessage,
            gaMessage,
            deptMessage,
            itMessage,
            imageUrl);

        var anySuccess = results.VisitorImage || results.VisitorText || results.Ga || results.It;

        return new SendWhatsAppResponse
        {
            Success = anySuccess,
            Message = anySuccess ? "WhatsApp berhasil dikirim" : "WhatsApp gagal dikirim",
            Results = results,
            ImageUrl = imageUrl
        };
    }

    // ─── Private: Mass Send Orchestrator ─────────────────────────────────────

    private async Task<WhatsAppSendResult> SendAllMessagesAsync(
        string visitorPhone,
        string? deptPhone,
        string visitorMessage,
        string gaMessage,
        string deptMessage,
        string itMessage,
        string imageUrl)
    {
        var result = new WhatsAppSendResult();

        // 1. Visitor - image dulu
        result.VisitorImage = await TrySendAsync("Visitor Image",
            () => SendImageOnlyAsync(visitorPhone, imageUrl));

        // 2. Visitor - text
        result.VisitorText = await TrySendAsync("Visitor Text",
            () => SendTextMessageAsync(visitorPhone, visitorMessage));

        // 3. GA
        result.Ga = await TrySendAsync("GA",
            () => SendTextMessageAsync(config.GaPhone, gaMessage));

        // 4. Dept (optional)
        if (!string.IsNullOrEmpty(deptPhone))
        {
            result.Dept = await TrySendAsync("Dept",
                () => SendTextMessageAsync(deptPhone, deptMessage));
        }

        // 5. IT
        result.It = await TrySendAsync("IT",
            () => SendTextMessageAsync(config.ItPhone, itMessage));

        logger.LogInformation("WhatsApp mass send result: {@Result}", result);
        return result;
    }

    // ─── Private: Individual Senders ─────────────────────────────────────────

    private async Task SendTextMessageAsync(string phone, string message)
    {
        var payload = new
        {
            api_key = config.ApiKey,
            number_key = config.NumberKey,
            phone_no = PhoneHelper.FormatToInternational(phone),
            message,
            wait_until_send = "1"
        };

        await PostToWatzapAsync($"{config.BaseUrl}/send_message", payload, TimeSpan.FromSeconds(20));
    }

    private async Task SendImageOnlyAsync(string phone, string imageUrl)
    {
        var payload = new
        {
            api_key = config.ApiKey,
            number_key = config.NumberKey,
            phone_no = PhoneHelper.FormatToInternational(phone),
            url = imageUrl,
            separate_caption = "1",
            wait_until_send = "1"
        };

        await PostToWatzapAsync($"{config.BaseUrl}/send_image_url", payload, TimeSpan.FromSeconds(30));
    }

    private async Task PostToWatzapAsync(string url, object payload, TimeSpan timeout)
    {
        var client = httpClientFactory.CreateClient();
        client.Timeout = timeout;

        var json = JsonSerializer.Serialize(payload, JsonOptions);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await client.PostAsync(url, content);
        response.EnsureSuccessStatusCode();
    }

    // ─── Private: Helpers ─────────────────────────────────────────────────────

    private async Task<bool> TrySendAsync(string label, Func<Task> action)
    {
        try
        {
            await action();
            logger.LogInformation("✅ {Label} sent", label);
            return true;
        }
        catch (Exception ex)
        {
            logger.LogError("❌ {Label} failed: {Message}", label, ex.Message);
            return false;
        }
    }

    private async Task<string?> GetBarcodeUrlAsync(string id)
    {
        const string query = "SELECT barcode_path FROM request_visit WHERE id = @id";

        await using var conn = new SqlConnection(dbConfig.ConnectionString);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@id", id);

        var result = await cmd.ExecuteScalarAsync();
        return result as string;
    }

    private static string BuildSafe(Func<string> formatter, string fallback)
    {
        try { return formatter(); }
        catch { return fallback; }
    }
}
