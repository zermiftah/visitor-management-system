namespace VmsBackend.Models.Requests;

public class CreateRequestVisitRequest
{
    public string Nik { get; set; } = string.Empty;
    public string Nama { get; set; } = string.Empty;
    public string NoTelp { get; set; } = string.Empty;
    public string NamaPerusahaan { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string? NoPlat { get; set; }
    public string? JenisKendaraan { get; set; }
    public string DeptDituju { get; set; } = string.Empty;
    public string PicDituju { get; set; } = string.Empty;
    public string KeteranganKunjungan { get; set; } = string.Empty;
    public string DateVisitStart { get; set; } = string.Empty;
    public string DateVisitEnd { get; set; } = string.Empty;
    public string? VisitType { get; set; }
    public int TotalVisitorGroup { get; set; } = 1;
}

public class PaginatedRequestVisitRequest
{
    public string? Search { get; set; }
    public string? Status { get; set; }
    public string? RequestStartDate { get; set; }
    public string? RequestEndDate { get; set; }
    public string? InStartDate { get; set; }
    public string? InEndDate { get; set; }
    public string? VisitStartDate { get; set; }
    public string? VisitEndDate { get; set; }
    public string? VisitType { get; set; }
    public int Page { get; set; } = 1;
    public int Limit { get; set; } = 20;
}

public class SendWhatsAppRequest
{
    public string Id { get; set; } = string.Empty;
    public string NoTelpVisitor { get; set; } = string.Empty;
    public string? NoTelpDept { get; set; }
    public VisitorDataDto VisitorData { get; set; } = new();
}

public class VisitorDataDto
{
    public string? Id { get; set; }
    public string? Nik { get; set; }
    public string? Nama { get; set; }
    public string? NoTelp { get; set; }
    public string? NamaPerusahaan { get; set; }
    public string? Department { get; set; }
    public string? NoPlat { get; set; }
    public string? JenisKendaraan { get; set; }
    public string? DeptDituju { get; set; }
    public string? PicDituju { get; set; }
    public string? KeteranganKunjungan { get; set; }
    public string? DateVisitStart { get; set; }
    public string? DateVisitEnd { get; set; }
    public string? VisitType { get; set; }
    public int TotalVisitorGroup { get; set; } = 1;
}
