namespace CWRS.Models;

public class WorkshopSearchViewModel
{
    public IReadOnlyList<Workshop> Workshops { get; set; } = Array.Empty<Workshop>();
    public string? SearchString { get; set; }
    public string? SessionSearchString { get; set; }
    public string? CookieSearchString { get; set; }
}
