
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace GroceryCashManagement.Application.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher<User> _passwordHasher;

        public UserService(
            IUserRepository userRepository,
            IPasswordHasher<User> passwordHasher)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _userRepository.GetAllUsersAsync();
        }

        public async Task<User?> GetUserByIdAsync(int userId)
        {
            return await _userRepository.GetUserByIdAsync(userId);
        }

        public async Task<User> AddUserAsync(User user)
        {
            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                user.PasswordHash
            );

            return await _userRepository.AddUserAsync(user);
        }

        public async Task<User?> UpdateUserAsync(int userId, User user)
        {
            if (!string.IsNullOrWhiteSpace(user.PasswordHash))
            {
                user.PasswordHash = _passwordHasher.HashPassword(
                    user,
                    user.PasswordHash
                );
            }

            return await _userRepository.UpdateUserAsync(userId, user);
        }
    }
}
