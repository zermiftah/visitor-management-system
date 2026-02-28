namespace VmsBackend.Models.Entities;

public class Department
{
    public int Id { get; set; }
    public string Nik { get; set; } = string.Empty;
    public string Nama { get; set; } = string.Empty;
    public string Dept { get; set; } = string.Empty;
    public string NoHp { get; set; } = string.Empty;
}

public class Security
{
    public int Id { get; set; }
    public string Nik { get; set; } = string.Empty;
    public string Nama { get; set; } = string.Empty;
}

public class RequestVisit
{
    public Guid Id { get; set; }
    public DateTime RequestDate { get; set; }
    public string RequesStatus { get; set; } = string.Empty;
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
    public string? BarcodePath { get; set; }
    public DateTime? InDate { get; set; }
    public DateTime? OutDate { get; set; }
    public string? Security { get; set; }
    public DateTime DateVisitStart { get; set; }
    public DateTime DateVisitEnd { get; set; }
    public string? VisitType { get; set; }
    public int TotalVisitorGroup { get; set; } = 1;
    public string? PhotoCheckin { get; set; }
    public string? PhotoCheckout { get; set; }
}
