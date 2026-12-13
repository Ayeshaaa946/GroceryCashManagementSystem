using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IDashboardRepository
    {
        Task<int> GetTodaysSalesAsync(DateTime today, DateTime tomorrow);
        Task<decimal> GetTodaysRevenueAsync(DateTime today, DateTime tomorrow);
        Task<decimal> GetTotalRevenueAsync();
        Task<int> GetTotalProductsAsync();
        Task<int> GetLowStockProductsAsync();
        Task<List<RecentTransactionSummary>> GetRecentTransactionsAsync();
    }
}