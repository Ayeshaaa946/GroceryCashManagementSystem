
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class AuthRepository : IAuthRepository
    {
        private readonly GroceryDbContext _context;

        public AuthRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetUserByUsernameAsync(string username)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Username == username);
        }

        public async Task<Role?> GetRoleByIdAsync(int roleId)
        {
            return await _context.Roles
                .FirstOrDefaultAsync(r => r.RoleID == roleId);
        }
    }
}
