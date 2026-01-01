using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SAV_Flash.Auth.Application.Interfaces;
using SAV_Flash.Auth.Domain.Entities;
using SAV_Flash.Auth.Infrastructure.Data;
using SAV_Flash.Shared.DTOs.Auth;

namespace SAV_Flash.Auth.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;
    private readonly IEmailService _emailService;
    private readonly AuthDbContext _context;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        ITokenService tokenService,
        IEmailService emailService,
        AuthDbContext context,
        ILogger<AuthService> logger)
    {
        _userManager = userManager;
        _tokenService = tokenService;
        _emailService = emailService;
        _context = context;
        _logger = logger;
    }

    public async Task<AuthResponseDto?> RegisterAsync(RegisterDto registerDto)
    {
        if (registerDto.Password != registerDto.ConfirmPassword)
        {
            return null;
        }

        // Validation du rôle
        var validRoles = new[] { "Client", "ResponsableSAV", "Admin" };
        if (!validRoles.Contains(registerDto.Role))
        {
            return null;
        }

        var existingUser = await _userManager.FindByEmailAsync(registerDto.Email);
        if (existingUser != null)
        {
            return null;
        }

        var user = new ApplicationUser
        {
            UserName = registerDto.Email,
            Email = registerDto.Email,
            Role = registerDto.Role,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, registerDto.Password);
        
        if (!result.Succeeded)
        {
            return null;
        }

        var accessToken = _tokenService.GenerateAccessToken(user.Id, user.Email!, user.Role);
        var refreshToken = _tokenService.GenerateRefreshToken();

        var refreshTokenEntity = new RefreshToken
        {
            Token = refreshToken,
            UserId = user.Id,
            ExpiryDate = DateTime.UtcNow.AddDays(7)
        };

        _context.RefreshTokens.Add(refreshTokenEntity);
        await _context.SaveChangesAsync();

        return new AuthResponseDto
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            Email = user.Email!,
            Role = user.Role,
            ExpiresIn = 3600
        };
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto loginDto)
    {
        var user = await _userManager.FindByEmailAsync(loginDto.Email);
        
        if (user == null)
        {
            return null;
        }

        var isPasswordValid = await _userManager.CheckPasswordAsync(user, loginDto.Password);
        
        if (!isPasswordValid)
        {
            return null;
        }

        var accessToken = _tokenService.GenerateAccessToken(user.Id, user.Email!, user.Role);
        var refreshToken = _tokenService.GenerateRefreshToken();

        var refreshTokenEntity = new RefreshToken
        {
            Token = refreshToken,
            UserId = user.Id,
            ExpiryDate = DateTime.UtcNow.AddDays(7)
        };

        _context.RefreshTokens.Add(refreshTokenEntity);
        await _context.SaveChangesAsync();

        return new AuthResponseDto
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            Email = user.Email!,
            Role = user.Role,
            ExpiresIn = 3600
        };
    }

    public async Task<AuthResponseDto?> RefreshTokenAsync(string refreshToken)
    {
        var isValid = await _tokenService.ValidateRefreshTokenAsync(refreshToken);
        
        if (!isValid)
        {
            return null;
        }

        var tokenEntity = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

        if (tokenEntity == null)
        {
            return null;
        }

        var user = await _userManager.FindByIdAsync(tokenEntity.UserId);
        
        if (user == null)
        {
            return null;
        }

        await _tokenService.RevokeRefreshTokenAsync(refreshToken);

        var newAccessToken = _tokenService.GenerateAccessToken(user.Id, user.Email!, user.Role);
        var newRefreshToken = _tokenService.GenerateRefreshToken();

        var newRefreshTokenEntity = new RefreshToken
        {
            Token = newRefreshToken,
            UserId = user.Id,
            ExpiryDate = DateTime.UtcNow.AddDays(7)
        };

        _context.RefreshTokens.Add(newRefreshTokenEntity);
        await _context.SaveChangesAsync();

        return new AuthResponseDto
        {
            Token = newAccessToken,
            RefreshToken = newRefreshToken,
            Email = user.Email!,
            Role = user.Role,
            ExpiresIn = 3600
        };
    }

    public async Task<UserDto?> GetUserByIdAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        
        if (user == null)
        {
            return null;
        }

        return new UserDto
        {
            Id = user.Id,
            Email = user.Email!,
            Role = user.Role
        };
    }

    public async Task<bool> RevokeTokenAsync(string refreshToken)
    {
        var tokenEntity = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

        if (tokenEntity == null)
        {
            return false;
        }

        _context.RefreshTokens.Remove(tokenEntity);
        await _context.SaveChangesAsync();

        return true;
    }

    // Password Reset Methods
    public async Task<bool> SendPasswordResetOtpAsync(string email)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user == null)
        {
            // Pour des raisons de sécurité, on retourne true même si l'utilisateur n'existe pas
            return true;
        }

        // Invalider tous les OTP précédents pour cet utilisateur
        var existingOtps = await _context.PasswordResetOtps
            .Where(o => o.Email == email && !o.IsUsed)
            .ToListAsync();
        
        foreach (var existingOtp in existingOtps)
        {
            existingOtp.IsUsed = true;
        }

        // Générer un nouveau code OTP à 6 chiffres
        var otp = GenerateOtp();

        var otpEntity = new PasswordResetOtp
        {
            UserId = user.Id,
            Email = email,
            Otp = otp,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddMinutes(10), // Valide 10 minutes
            IsUsed = false
        };

        _context.PasswordResetOtps.Add(otpEntity);
        await _context.SaveChangesAsync();

        // Envoyer l'email avec le code OTP
        return await _emailService.SendOtpEmailAsync(email, otp);
    }

    public async Task<bool> VerifyOtpAsync(string email, string otp)
    {
        var otpEntity = await _context.PasswordResetOtps
            .Where(o => o.Email == email && o.Otp == otp && !o.IsUsed && o.ExpiresAt > DateTime.UtcNow)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync();

        return otpEntity != null;
    }

    public async Task<(bool Success, List<string> Errors)> ResetPasswordAsync(string email, string otp, string newPassword)
    {
        var errors = new List<string>();
        
        var otpEntity = await _context.PasswordResetOtps
            .Where(o => o.Email == email && o.Otp == otp && !o.IsUsed && o.ExpiresAt > DateTime.UtcNow)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync();

        if (otpEntity == null)
        {
            errors.Add("Code OTP invalide ou expiré");
            return (false, errors);
        }

        var user = await _userManager.FindByEmailAsync(email);
        if (user == null)
        {
            errors.Add("Utilisateur non trouvé");
            return (false, errors);
        }

        // Réinitialiser le mot de passe
        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        var result = await _userManager.ResetPasswordAsync(user, token, newPassword);

        if (result.Succeeded)
        {
            // Marquer l'OTP comme utilisé
            otpEntity.IsUsed = true;
            await _context.SaveChangesAsync();
            return (true, errors);
        }

        // Collecter les erreurs de validation du mot de passe
        foreach (var error in result.Errors)
        {
            var errorMessage = error.Code switch
            {
                "PasswordTooShort" => "Le mot de passe doit contenir au moins 8 caractères",
                "PasswordRequiresDigit" => "Le mot de passe doit contenir au moins un chiffre",
                "PasswordRequiresLower" => "Le mot de passe doit contenir au moins une minuscule",
                "PasswordRequiresUpper" => "Le mot de passe doit contenir au moins une majuscule",
                "PasswordRequiresNonAlphanumeric" => "Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*)",
                _ => error.Description
            };
            errors.Add(errorMessage);
        }

        return (false, errors);
    }

    public async Task<(bool Success, string? GeneratedPassword, List<string> Errors)> CreateUserWithAutoPasswordAsync(string email, string role)
    {
        var errors = new List<string>();

        // Validation du rôle
        var validRoles = new[] { "Client", "Technicien", "ResponsableSAV", "Admin" };
        if (!validRoles.Contains(role))
        {
            errors.Add("Rôle invalide");
            return (false, null, errors);
        }

        var existingUser = await _userManager.FindByEmailAsync(email);
        if (existingUser != null)
        {
            errors.Add("Un utilisateur avec cet email existe déjà");
            return (false, null, errors);
        }

        // Générer un mot de passe aléatoire sécurisé
        var generatedPassword = GenerateSecurePassword();

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            Role = role,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, generatedPassword);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                errors.Add(error.Description);
            }
            return (false, null, errors);
        }

        // Envoyer l'email de bienvenue avec le mot de passe
        var emailSent = await _emailService.SendWelcomeEmailAsync(email, generatedPassword, role);
        if (!emailSent)
        {
            // Si l'email n'a pas pu être envoyé, on log l'erreur mais on ne rollback pas la création de l'utilisateur
            // L'utilisateur pourra toujours utiliser la fonctionnalité de réinitialisation de mot de passe
            _logger.LogWarning("Échec de l'envoi de l'email de bienvenue à {Email}, mais l'utilisateur a été créé", email);
        }

        return (true, generatedPassword, errors);
    }

    private static string GenerateOtp()
    {
        var random = new Random();
        return random.Next(100000, 999999).ToString();
    }

    private static string GenerateSecurePassword()
    {
        const string lowercase = "abcdefghijklmnopqrstuvwxyz";
        const string uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const string digits = "0123456789";
        const string specialChars = "!@#$%^&*";

        var random = new Random();
        var password = new System.Text.StringBuilder();

        // Assurer au moins un caractère de chaque type
        password.Append(lowercase[random.Next(lowercase.Length)]);
        password.Append(uppercase[random.Next(uppercase.Length)]);
        password.Append(digits[random.Next(digits.Length)]);
        password.Append(specialChars[random.Next(specialChars.Length)]);

        // Remplir le reste avec des caractères aléatoires
        var allChars = lowercase + uppercase + digits + specialChars;
        for (int i = 4; i < 12; i++) // Longueur totale de 12 caractères
        {
            password.Append(allChars[random.Next(allChars.Length)]);
        }

        // Mélanger les caractères
        var passwordArray = password.ToString().ToCharArray();
        for (int i = passwordArray.Length - 1; i > 0; i--)
        {
            int j = random.Next(i + 1);
            (passwordArray[i], passwordArray[j]) = (passwordArray[j], passwordArray[i]);
        }

        return new string(passwordArray);
    }

    public async Task<(bool Success, List<string> Errors)> ChangePasswordAsync(string userId, string currentPassword, string newPassword)
    {
        var errors = new List<string>();

        try
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                errors.Add("Utilisateur non trouvé");
                return (false, errors);
            }

            // Vérifier le mot de passe actuel
            var isCurrentPasswordValid = await _userManager.CheckPasswordAsync(user, currentPassword);
            if (!isCurrentPasswordValid)
            {
                errors.Add("Le mot de passe actuel est incorrect");
                return (false, errors);
            }

            // Changer le mot de passe
            var result = await _userManager.ChangePasswordAsync(user, currentPassword, newPassword);
            if (!result.Succeeded)
            {
                errors.AddRange(result.Errors.Select(e => e.Description));
                return (false, errors);
            }

            _logger.LogInformation("Password changed successfully for user {UserId}", userId);
            return (true, new List<string>());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error changing password for user {UserId}", userId);
            errors.Add("Une erreur s'est produite lors du changement de mot de passe");
            return (false, errors);
        }
    }

    public async Task<(bool Success, List<string> Errors)> UpdateEmailAsync(string userId, string newEmail)
    {
        var errors = new List<string>();

        try
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                errors.Add("Utilisateur non trouvé");
                return (false, errors);
            }

            // Vérifier si l'email est déjà utilisé par un autre utilisateur
            var existingUser = await _userManager.FindByEmailAsync(newEmail);
            if (existingUser != null && existingUser.Id != userId)
            {
                errors.Add("Cet email est déjà utilisé par un autre utilisateur");
                return (false, errors);
            }

            // Générer un token de confirmation d'email
            var token = await _userManager.GenerateChangeEmailTokenAsync(user, newEmail);
            
            // Changer l'email
            var result = await _userManager.ChangeEmailAsync(user, newEmail, token);
            if (!result.Succeeded)
            {
                errors.AddRange(result.Errors.Select(e => e.Description));
                return (false, errors);
            }

            // Mettre à jour le nom d'utilisateur si nécessaire
            if (user.UserName != newEmail)
            {
                var setUserNameResult = await _userManager.SetUserNameAsync(user, newEmail);
                if (!setUserNameResult.Succeeded)
                {
                    errors.AddRange(setUserNameResult.Errors.Select(e => e.Description));
                    return (false, errors);
                }
            }

            _logger.LogInformation("Email updated successfully for user {UserId}", userId);
            return (true, new List<string>());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating email for user {UserId}", userId);
            errors.Add("Une erreur s'est produite lors de la mise à jour de l'email");
            return (false, errors);
        }
    }
}


