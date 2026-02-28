namespace VmsBackend.Helpers;

public static class DateHelper
{
    private static readonly string[] MonthNames =
        ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];

    public static string FormatDateRange(DateTime? start, DateTime? end)
    {
        if (start is null) return "-";

        var s = start.Value;
        var startStr = $"{s.Day} {MonthNames[s.Month - 1]} {s.Year}";

        if (end is null || s.Date == end.Value.Date)
            return startStr;

        var e = end.Value;

        if (s.Month == e.Month && s.Year == e.Year)
            return $"{s.Day} - {e.Day} {MonthNames[s.Month - 1]} {s.Year}";

        if (s.Year == e.Year)
            return $"{s.Day} {MonthNames[s.Month - 1]} - {e.Day} {MonthNames[e.Month - 1]} {s.Year}";

        return $"{s.Day} {MonthNames[s.Month - 1]} {s.Year} - {e.Day} {MonthNames[e.Month - 1]} {e.Year}";
    }
}
