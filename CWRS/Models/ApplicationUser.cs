using Microsoft.AspNetCore.Identity;

namespace CWRS.Models;

public class ApplicationUser : IdentityUser
{
    public string DisplayName { get; set; } = string.Empty;
}
