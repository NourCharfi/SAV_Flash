using SAV_Flash.Shared.DTOs.Auth;

namespace SAV_Flash.Auth.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto?> RegisterAsync(RegisterDto registerDto);
    Task<AuthResponseDto?> LoginAsync(LoginDto loginDto);
    Task<AuthResponseDto?> RefreshTokenAsync(string refreshToken);
    Task<UserDto?> GetUserByIdAsync(string userId);
    Task<bool> RevokeTokenAsync(string refreshToken);
    
    // Password Reset
    Task<bool> SendPasswordResetOtpAsync(string email);
    Task<bool> VerifyOtpAsync(string email, string otp);
    Task<(bool Success, List<string> Errors)> ResetPasswordAsync(string email, string otp, string newPassword);
    
    // User Creation with Auto-generated Password
    Task<(bool Success, string? GeneratedPassword, List<string> Errors)> CreateUserWithAutoPasswordAsync(string email, string role);
    
    // Change Password
    Task<(bool Success, List<string> Errors)> ChangePasswordAsync(string userId, string currentPassword, string newPassword);
    
    // Update Email
    Task<(bool Success, List<string> Errors)> UpdateEmailAsync(string userId, string newEmail);
}


