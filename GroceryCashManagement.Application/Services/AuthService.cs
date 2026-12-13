
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace GroceryCashManagement.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _authRepository;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;

        public AuthService(
            IAuthRepository authRepository,
            IPasswordHasher<User> passwordHasher,
            IConfiguration configuration)
        {
            _authRepository = authRepository;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto request)
        {
            var user = await _authRepository.GetUserByUsernameAsync(
                request.Username.Trim()
            );

            if (user == null)
                return null;

            PasswordVerificationResult passwordResult;

            try
            {
                passwordResult = _passwordHasher.VerifyHashedPassword(
                    user,
                    user.PasswordHash,
                    request.Password
                );
            }
            catch (FormatException)
            {
                throw new InvalidOperationException(
                    "The stored password hash is not in ASP.NET Identity format. " +
                    "The existing password storage format must be identified before login can be fixed."
                );
            }

            if (passwordResult == PasswordVerificationResult.Failed)
                return null;

            var role = await _authRepository.GetRoleByIdAsync(user.RoleID);

            if (role == null)
                return null;

            var key = _configuration["Jwt:Key"];
            var issuer = _configuration["Jwt:Issuer"];
            var audience = _configuration["Jwt:Audience"];

            if (string.IsNullOrWhiteSpace(key) ||
                string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience))
            {
                throw new InvalidOperationException(
                    "JWT configuration is missing."
                );
            }

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, role.RoleName)
            };

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var expiryMinutes = Convert.ToDouble(
                _configuration["Jwt:ExpiryMinutes"] ?? "60"
            );

            var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

            var jwtToken = new JwtSecurityToken(
                issuer,
                audience,
                claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            var tokenString =
                new JwtSecurityTokenHandler().WriteToken(jwtToken);

            return new LoginResponseDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Username = user.Username,
                Role = role.RoleName,
                Token = tokenString,
                ExpiresAt = expiresAt
            };
        }
    }
}
