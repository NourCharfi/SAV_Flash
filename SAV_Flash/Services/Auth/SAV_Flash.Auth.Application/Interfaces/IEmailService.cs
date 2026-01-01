namespace SAV_Flash.Auth.Application.Interfaces;

public interface IEmailService
{
    Task<bool> SendOtpEmailAsync(string email, string otp);
    Task<bool> SendWelcomeEmailAsync(string email, string password, string role);
}


