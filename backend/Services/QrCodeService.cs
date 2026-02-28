using QRCoder;
using VmsBackend.Interfaces;

namespace VmsBackend.Services;

public class QrCodeService(ILogger<QrCodeService> logger) : IQrCodeService
{
    public Task<byte[]> GenerateQrBufferAsync(string text)
    {
        logger.LogInformation("Generating QR code for: {Text}", text);

        using var qrGenerator = new QRCodeGenerator();
        using var qrData = qrGenerator.CreateQrCode(text, QRCodeGenerator.ECCLevel.M);
        using var qrCode = new PngByteQRCode(qrData);

        // Scale 6 = 6px per module, equivalent to bwip-js scale:6
        var buffer = qrCode.GetGraphic(6);

        return Task.FromResult(buffer);
    }
}
