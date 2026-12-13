
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly GroceryDbContext _context;

        public UserRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _context.Users
                .Include(u => u.Role)
                .OrderBy(u => u.FullName)
                .ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(int userId)
        {
            return await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == userId);
        }

        public async Task<User> AddUserAsync(User user)
        {
            bool usernameExists = await _context.Users
                .AnyAsync(u => u.Username == user.Username);

            if (usernameExists)
                throw new InvalidOperationException("Username already exists.");

            bool roleExists = await _context.Roles
                .AnyAsync(r => r.RoleID == user.RoleID);

            if (!roleExists)
                throw new InvalidOperationException("Selected role does not exist.");

            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();

            return user;
        }

        public async Task<User?> UpdateUserAsync(int userId, User user)
        {
            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (existingUser == null)
                return null;

            bool usernameExists = await _context.Users
                .AnyAsync(u => u.Username == user.Username &&
                               u.UserID != userId);

            if (usernameExists)
                throw new InvalidOperationException("Username already exists.");

            bool roleExists = await _context.Roles
                .AnyAsync(r => r.RoleID == user.RoleID);

            if (!roleExists)
                throw new InvalidOperationException("Selected role does not exist.");

            var currentRole = await _context.Roles
                .FirstOrDefaultAsync(r => r.RoleID == existingUser.RoleID);

            var newRole = await _context.Roles
                .FirstOrDefaultAsync(r => r.RoleID == user.RoleID);

            if (currentRole?.RoleName == "Admin" &&
                newRole?.RoleName != "Admin")
            {
                int adminCount = await _context.Users
                    .CountAsync(u => u.RoleID == existingUser.RoleID);

                if (adminCount <= 1)
                    throw new InvalidOperationException(
                        "The last Admin account cannot be demoted.");
            }

            existingUser.FullName = user.FullName;
            existingUser.Username = user.Username;
            existingUser.RoleID = user.RoleID;

            if (!string.IsNullOrWhiteSpace(user.PasswordHash))
                existingUser.PasswordHash = user.PasswordHash;

            await _context.SaveChangesAsync();

            return existingUser;
        }

        public Task<bool> DeactivateUserAsync(int userId)
        {
            throw new NotImplementedException();
        }
    }
}
