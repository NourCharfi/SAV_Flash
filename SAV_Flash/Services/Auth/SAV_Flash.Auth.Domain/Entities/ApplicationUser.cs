using Microsoft.AspNetCore.Identity;

namespace SAV_Flash.Auth.Domain.Entities;

public class ApplicationUser : IdentityUser
{
    public string Role { get; set; } = "Client";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}


