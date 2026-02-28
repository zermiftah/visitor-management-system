using System.Text.RegularExpressions;

namespace VmsBackend.Helpers;

public static class PhoneHelper
{
    public static string FormatToInternational(string phone)
    {
        var clean = Regex.Replace(phone, @"\D", "");

        if (clean.StartsWith("62")) return clean;
        if (clean.StartsWith("0")) return $"62{clean[1..]}";

        return $"62{clean}";
    }
}
