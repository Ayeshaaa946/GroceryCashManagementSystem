using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly GroceryDbContext _context;

        public DashboardRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<int> GetTodaysSalesAsync(
            DateTime today, DateTime tomorrow)
        {
            return await _context.Sales
                .CountAsync(s =>
                    s.Status == "Completed" &&
                    s.SaleDate.HasValue &&
                    s.SaleDate.Value >= today &&
                    s.SaleDate.Value < tomorrow);
        }

        public async Task<decimal> GetTodaysRevenueAsync(
            DateTime today, DateTime tomorrow)
        {
            return await _context.Sales
                .Where(s =>
                    s.Status == "Completed" &&
                    s.SaleDate.HasValue &&
                    s.SaleDate.Value >= today &&
                    s.SaleDate.Value < tomorrow)
                .SumAsync(s => (decimal?)s.TotalAmount) ?? 0;
        }

        public async Task<decimal> GetTotalRevenueAsync()
        {
            return await _context.Sales
                .Where(s => s.Status == "Completed")
                .SumAsync(s => (decimal?)s.TotalAmount) ?? 0;
        }

        public async Task<int> GetTotalProductsAsync()
        {
            return await _context.Products.CountAsync();
        }

        public async Task<int> GetLowStockProductsAsync()
        {
            return await _context.Inventories
                .CountAsync(i => i.Quantity <= i.ReorderLevel);
        }

        public async Task<List<RecentTransactionSummary>> GetRecentTransactionsAsync()
        {
            return await _context.Sales
                .Where(s => s.Status == "Completed")
                .OrderByDescending(s => s.SaleDate)
                .Take(5)
                .Select(s => new RecentTransactionSummary
                {
                    SaleID = s.SaleID,
                    SaleDate = s.SaleDate,
                    TotalAmount = s.TotalAmount,
                    Status = s.Status
                })
                .ToListAsync();
        }
    }
}