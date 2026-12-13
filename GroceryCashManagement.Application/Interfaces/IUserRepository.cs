
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<List<User>> GetAllUsersAsync();

        Task<User?> GetUserByIdAsync(int userId);

        Task<User> AddUserAsync(User user);

        Task<User?> UpdateUserAsync(int userId, User user);

        Task<bool> DeactivateUserAsync(int userId);
    }
}
