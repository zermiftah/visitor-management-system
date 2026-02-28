namespace VmsBackend.Models.Responses;

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public T? Data { get; set; }
    public string? Error { get; set; }

    public static ApiResponse<T> Ok(T data, string? message = null) =>
        new() { Success = true, Data = data, Message = message };

    public static ApiResponse<T> Fail(string error, string? message = null) =>
        new() { Success = false, Error = error, Message = message };
}

public class PaginatedResponse<T>
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public IEnumerable<T> Data { get; set; } = [];
    public PaginationMeta Pagination { get; set; } = new();
}

public class PaginationMeta
{
    public int CurrentPage { get; set; }
    public int TotalPages { get; set; }
    public int TotalData { get; set; }
    public int Limit { get; set; }
    public bool HasNextPage { get; set; }
}

public class CreateRequestVisitResponse
{
    public Guid Id { get; set; }
    public string BarcodePath { get; set; } = string.Empty;
    public string QrBase64 { get; set; } = string.Empty;
}

public class WhatsAppSendResult
{
    public bool VisitorImage { get; set; }
    public bool VisitorText { get; set; }
    public bool Ga { get; set; }
    public bool Dept { get; set; }
    public bool It { get; set; }
}

public class SendWhatsAppResponse
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public WhatsAppSendResult? Results { get; set; }
    public string? ImageUrl { get; set; }
}

public class CheckInOutResponse
{
    public string PhotoPath { get; set; } = string.Empty;
    public string PhotoUrl { get; set; } = string.Empty;
}
