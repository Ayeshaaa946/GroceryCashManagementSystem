
using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
    }
}
