namespace VmsBackend.Configuration;

public class DatabaseConfig
{
    public string ConnectionString { get; set; } = string.Empty;
}

public class SftpConfig
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 22;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string RemotePath { get; set; } = string.Empty;
    public string PublicBaseUrl { get; set; } = string.Empty;
}

public class WhatsAppConfig
{
    public string ApiKey { get; set; } = string.Empty;
    public string NumberKey { get; set; } = string.Empty;
    public string BaseUrl { get; set; } = string.Empty;
    public string GaPhone { get; set; } = string.Empty;
    public string ItPhone { get; set; } = string.Empty;
}

public class AppConfig
{
    public int Port { get; set; } = 5002;
    public string PhotoBaseUrl { get; set; } = string.Empty;
}
