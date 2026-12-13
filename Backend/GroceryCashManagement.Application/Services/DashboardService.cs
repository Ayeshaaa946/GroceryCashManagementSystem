using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IDashboardRepository _repository;

        public DashboardService(IDashboardRepository repository)
        {
            _repository = repository;
        }

        public async Task<DashboardSummary> GetDashboardSummaryAsync()
        {
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            var todaysSales =
                await _repository.GetTodaysSalesAsync(today, tomorrow);

            var todaysRevenue =
                await _repository.GetTodaysRevenueAsync(today, tomorrow);

            var totalRevenue =
                await _repository.GetTotalRevenueAsync();

            var totalProducts =
                await _repository.GetTotalProductsAsync();

            var lowStockProducts =
                await _repository.GetLowStockProductsAsync();

            var recentTransactions =
                await _repository.GetRecentTransactionsAsync();

            return new DashboardSummary
            {
                TodaysSales = todaysSales,
                TodaysRevenue = todaysRevenue,
                TotalRevenue = totalRevenue,
                TotalProducts = totalProducts,
                LowStockProducts = lowStockProducts,
                RecentTransactions = recentTransactions
            };
        }
    }
}