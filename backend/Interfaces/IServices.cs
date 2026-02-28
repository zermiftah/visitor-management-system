using VmsBackend.Models.Entities;
using VmsBackend.Models.Requests;
using VmsBackend.Models.Responses;

namespace VmsBackend.Interfaces;

public interface IDepartmentService
{
    Task<IEnumerable<Department>> GetAllAsync();
}

public interface ISecurityService
{
    Task<IEnumerable<Security>> GetAllAsync();
}

public interface IRequestVisitService
{
    Task<CreateRequestVisitResponse> CreateAsync(CreateRequestVisitRequest request);
    Task<PaginatedResponse<RequestVisit>> GetPaginatedAsync(PaginatedRequestVisitRequest request);
    Task<IEnumerable<RequestVisit>> GetPaginatedRawAsync(PaginatedRequestVisitRequest request);
    Task<RequestVisit?> GetByIdAsync(string id);
    Task<CheckInOutResponse> UpdateCheckInOutAsync(string id, string type, string security, string photoPath);
}

public interface IWhatsAppService
{
    Task<SendWhatsAppResponse> SendVisitorNotificationAsync(SendWhatsAppRequest request);
}

public interface IQrCodeService
{
    Task<byte[]> GenerateQrBufferAsync(string text);
}

public interface ISftpService
{
    Task<string> UploadFileAsync(byte[] buffer, string filename);
}
