using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface ICashManagementService
    {
        Task<CashSessionSummary?> GetCurrentSessionAsync(int userId);

        Task<CashSessionSummary> OpenSessionAsync(
            int userId, decimal openingBalance);

        Task<CashSessionSummary> AddExpenseAsync(
            int sessionId, int userId, string description, decimal amount);

        Task<CashSessionSummary> CloseSessionAsync(
            int sessionId, int userId, decimal actualClosingCash);
    }
}