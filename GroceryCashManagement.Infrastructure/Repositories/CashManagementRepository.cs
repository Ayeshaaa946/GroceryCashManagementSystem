using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class CashManagementRepository : ICashManagementRepository
    {
        private readonly GroceryDbContext _context;

        public CashManagementRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<CashSession?> GetCurrentSessionAsync(int userId)
        {
            return await _context.CashSessions
                .Where(s => s.UserID == userId && s.ClosedAt == null)
                .OrderByDescending(s => s.SessionID)
                .FirstOrDefaultAsync();
        }

        public async Task<bool> UserExistsAsync(int userId)
        {
            return await _context.Users
                .AnyAsync(u => u.UserID == userId);
        }

        public async Task<bool> HasOpenSessionAsync(int userId)
        {
            return await _context.CashSessions
                .AnyAsync(s => s.UserID == userId && s.ClosedAt == null);
        }

        public async Task<CashSession?> GetOpenSessionAsync(
            int sessionId, int userId)
        {
            return await _context.CashSessions
                .FirstOrDefaultAsync(s =>
                    s.SessionID == sessionId &&
                    s.UserID == userId &&
                    s.ClosedAt == null);
        }

        public async Task AddCashSessionAsync(CashSession session)
        {
            await _context.CashSessions.AddAsync(session);
            await _context.SaveChangesAsync();
        }

        public async Task AddExpenseAsync(Expense expense)
        {
            await _context.Expenses.AddAsync(expense);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<decimal> GetCashReceivedAsync(int sessionId)
        {
            return await _context.Payments
                .Where(p =>
                    p.SessionID == sessionId &&
                    p.PaymentMethod == "Cash")
                .SumAsync(p => (decimal?)p.Amount) ?? 0;
        }

        public async Task<decimal> GetCashRefundsAsync(int sessionId)
        {
            return await _context.Payments
                .Where(p =>
                    p.SessionID == sessionId &&
                    p.PaymentMethod == "Cash Refund")
                .SumAsync(p => (decimal?)p.Amount) ?? 0;
        }

        public async Task<decimal> GetTotalExpensesAsync(int sessionId)
        {
            return await _context.Expenses
                .Where(e => e.SessionID == sessionId)
                .SumAsync(e => (decimal?)e.Amount) ?? 0;
        }
    }
}