using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface ICashManagementRepository
    {
        Task<CashSession?> GetCurrentSessionAsync(int userId);
        Task<bool> UserExistsAsync(int userId);
        Task<bool> HasOpenSessionAsync(int userId);
        Task<CashSession?> GetOpenSessionAsync(int sessionId, int userId);

        Task AddCashSessionAsync(CashSession session);
        Task AddExpenseAsync(Expense expense);
        Task SaveChangesAsync();

        Task<decimal> GetCashReceivedAsync(int sessionId);
        Task<decimal> GetCashRefundsAsync(int sessionId);
        Task<decimal> GetTotalExpensesAsync(int sessionId);
    }
}