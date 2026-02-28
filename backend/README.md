# VMS Backend - .NET 8

Backend Visitor Management System (VMS) PT. Pratama Abadi Industri JX2, dimigrasi dari Node.js ke **ASP.NET Core 8**.

---

## 📁 Struktur Folder

```
VmsBackend/
├── Controllers/
│   ├── DepartmentController.cs       # GET /api/department
│   ├── SecurityController.cs         # GET /api/security
│   ├── RequestVisitController.cs     # POST/GET/PUT request-visit
│   └── WhatsAppController.cs         # POST /api/send-visitor-wa
│
├── Services/
│   ├── DepartmentService.cs
│   ├── SecurityService.cs
│   ├── RequestVisitService.cs        # Core business logic
│   ├── WhatsAppService.cs            # Mass WA send orchestrator
│   ├── QrCodeService.cs              # QR code generator
│   └── SftpService.cs                # Upload ke VPS via SFTP
│
├── Interfaces/
│   └── IServices.cs                  # Semua interface service
│
├── Models/
│   ├── Entities/     → DB entities
│   ├── Requests/     → Request DTO
│   └── Responses/    → Response DTO
│
├── Helpers/
│   ├── DateHelper.cs                 # Format tanggal Indonesia
│   ├── PhoneHelper.cs                # Format nomor HP → 62xxx
│   └── WhatsAppMessageFormatter.cs  # Template pesan WA
│
├── Configuration/
│   └── AppConfiguration.cs          # Typed config classes
│
├── Middleware/
│   └── GlobalExceptionMiddleware.cs
│
├── appsettings.json                  # Konfigurasi koneksi, SFTP, WA
└── Program.cs                        # Entry point & DI registration
```

---

## 🚀 Setup & Jalankan

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)

### Install & Run
```bash
cd VmsBackend
dotnet restore
dotnet run
```

Server berjalan di: `http://localhost:5002`

### Build Production
```bash
dotnet publish -c Release -o ./publish
```

---

## 📦 NuGet Packages

| Package | Fungsi |
|---|---|
| `Microsoft.Data.SqlClient` | Koneksi SQL Server |
| `QRCoder` | Generate QR code PNG |
| `SSH.NET` | SFTP upload ke VPS |
| `SixLabors.ImageSharp` | Image processing (opsional) |

---

## 🔌 API Endpoints

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/department` | List department |
| GET | `/api/security` | List security |
| POST | `/api/request-visit` | Buat visit baru + QR + upload SFTP |
| POST | `/api/request-visit-paginated` | List visit dengan filter & pagination |
| GET | `/api/request-visit-paginated/stream` | SSE real-time stream |
| GET | `/api/request-visit/by-id/{id}` | Detail visit by ID |
| PUT | `/api/request-visit/update-date` | Check-in / Check-out + upload foto |
| POST | `/api/send-visitor-wa` | Kirim notifikasi WhatsApp massal |

---

## ⚙️ Konfigurasi (appsettings.json)

```json
{
  "Database": {
    "ConnectionString": "Server=...;Database=JX2GA;..."
  },
  "Sftp": {
    "Host": "168.231.122.53",
    "RemotePath": "/var/www/vms-barcode/",
    "PublicBaseUrl": "https://pratamajx2.co.id/vms-barcode/"
  },
  "WhatsApp": {
    "ApiKey": "...",
    "GaPhone": "082128732604",
    "ItPhone": "082118621064"
  }
}
```
