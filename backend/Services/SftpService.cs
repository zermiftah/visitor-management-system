using Renci.SshNet;
using VmsBackend.Configuration;
using VmsBackend.Interfaces;

namespace VmsBackend.Services;

public class SftpService(SftpConfig config, ILogger<SftpService> logger) : ISftpService
{
    public async Task<string> UploadFileAsync(byte[] buffer, string filename)
    {
        var remotePath = $"{config.RemotePath}{filename}";

        logger.LogInformation("Uploading {Filename} to SFTP: {RemotePath}", filename, remotePath);

        var connectionInfo = new ConnectionInfo(
            config.Host,
            config.Port,
            config.Username,
            new PasswordAuthenticationMethod(config.Username, config.Password)
        );

        using var sftp = new SftpClient(connectionInfo);

        await Task.Run(() =>
        {
            sftp.Connect();
            using var stream = new MemoryStream(buffer);
            sftp.UploadFile(stream, remotePath, overwrite: true);
            sftp.Disconnect();
        });

        var publicUrl = $"{config.PublicBaseUrl}{filename}";
        logger.LogInformation("Upload sukses. URL: {Url}", publicUrl);

        return publicUrl;
    }
}
