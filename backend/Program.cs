using VmsBackend.Configuration;
using VmsBackend.Interfaces;
using VmsBackend.Middleware;
using VmsBackend.Services;

var builder = WebApplication.CreateBuilder(args);

// ─── Configuration ────────────────────────────────────────────────────────────

var dbConfig = builder.Configuration.GetSection("Database").Get<DatabaseConfig>()!;
var sftpConfig = builder.Configuration.GetSection("Sftp").Get<SftpConfig>()!;
var waConfig = builder.Configuration.GetSection("WhatsApp").Get<WhatsAppConfig>()!;
var appConfig = builder.Configuration.GetSection("App").Get<AppConfig>()!;

builder.Services.AddSingleton(dbConfig);
builder.Services.AddSingleton(sftpConfig);
builder.Services.AddSingleton(waConfig);
builder.Services.AddSingleton(appConfig);

// ─── HTTP ─────────────────────────────────────────────────────────────────────

builder.Services.AddHttpClient();

// ─── CORS ─────────────────────────────────────────────────────────────────────

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// ─── Services (DI) ────────────────────────────────────────────────────────────

builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<ISecurityService, SecurityService>();
builder.Services.AddScoped<IQrCodeService, QrCodeService>();
builder.Services.AddScoped<ISftpService, SftpService>();
builder.Services.AddScoped<IRequestVisitService, RequestVisitService>();
builder.Services.AddScoped<IWhatsAppService, WhatsAppService>();

// ─── Controllers ─────────────────────────────────────────────────────────────

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.SnakeCaseLower;
    });

// ─── App Build ────────────────────────────────────────────────────────────────

var app = builder.Build();

app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseCors();

// Static files untuk foto checkin/checkout
app.UseStaticFiles();
app.MapStaticAssets();

// Serve folder data/img secara eksplisit
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "data")),
    RequestPath = "/data"
});

app.MapControllers();

app.Run($"http://0.0.0.0:{appConfig.Port}");
