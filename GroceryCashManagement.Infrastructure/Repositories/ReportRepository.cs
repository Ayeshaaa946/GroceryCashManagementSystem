using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class ReportRepository : IReportRepository
    {
        private readonly GroceryDbContext _context;

        public ReportRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<SalesReportRow>> GetSalesReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            var query = _context.Sales
                .Where(s => s.Status == "Completed");

            if (fromDate.HasValue)
            {
                query = query.Where(s =>
                    s.SaleDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(s =>
                    s.SaleDate < endDate);
            }

            return await query
                .OrderByDescending(s => s.SaleDate)
                .Select(s => new SalesReportRow
                {
                    SaleID = s.SaleID,
                    SaleDate = s.SaleDate,
                    TotalAmount = s.TotalAmount,
                    Status = s.Status
                })
                .ToListAsync();
        }

        public async Task<List<PurchaseReportRow>> GetPurchaseReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            var query = _context.Purchases.AsQueryable();

            if (fromDate.HasValue)
            {
                query = query.Where(p =>
                    p.PurchaseDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(p =>
                    p.PurchaseDate < endDate);
            }

            return await query
                .OrderByDescending(p => p.PurchaseDate)
                .Select(p => new PurchaseReportRow
                {
                    PurchaseID = p.PurchaseID,
                    SupplierID = p.SupplierID,
                    PurchaseDate = p.PurchaseDate,
                    TotalAmount = p.TotalAmount,
                    Status = p.Status
                })
                .ToListAsync();
        }

        public async Task<List<InventoryReportRow>> GetInventoryReportAsync()
        {
            return await (
                from inventory in _context.Inventories
                join product in _context.Products
                    on inventory.ProductID equals product.ProductID
                orderby product.ProductName
                select new InventoryReportRow
                {
                    ProductID = product.ProductID,
                    ProductName = product.ProductName,
                    Quantity = inventory.Quantity,
                    ReorderLevel = inventory.ReorderLevel,
                    StockStatus =
                        inventory.Quantity <= inventory.ReorderLevel
                            ? "Low Stock"
                            : "Available"
                }
            ).ToListAsync();
        }

        public async Task<List<ExpenseReportRow>> GetExpenseReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            var query = _context.Expenses.AsQueryable();

            if (fromDate.HasValue)
            {
                query = query.Where(e =>
                    e.ExpenseDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(e =>
                    e.ExpenseDate < endDate);
            }

            return await query
                .OrderByDescending(e => e.ExpenseDate)
                .Select(e => new ExpenseReportRow
                {
                    ExpenseID = e.ExpenseID,
                    UserID = e.UserID,
                    SessionID = e.SessionID,
                    Description = e.Description,
                    Amount = e.Amount,
                    ExpenseDate = e.ExpenseDate
                })
                .ToListAsync();
        }

        public async Task<List<ReturnReportRow>> GetReturnsReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            var query = _context.SalesReturns.AsQueryable();

            if (fromDate.HasValue)
            {
                query = query.Where(r =>
                    r.ReturnDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(r =>
                    r.ReturnDate < endDate);
            }

            return await query
                .OrderByDescending(r => r.ReturnDate)
                .Select(r => new ReturnReportRow
                {
                    ReturnID = r.ReturnID,
                    SaleID = r.SaleID,
                    ReturnDate = r.ReturnDate,
                    RefundAmount = r.RefundAmount
                })
                .ToListAsync();
        }

        public async Task<ProfitReport> GetProfitReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            var salesQuery = _context.Sales
                .Where(s => s.Status == "Completed");

            if (fromDate.HasValue)
            {
                salesQuery = salesQuery.Where(s =>
                    s.SaleDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                salesQuery = salesQuery.Where(s =>
                    s.SaleDate < endDate);
            }

            decimal totalSales = await salesQuery
                .SumAsync(s => (decimal?)s.TotalAmount) ?? 0;

            var returnsQuery = _context.SalesReturns.AsQueryable();

            if (fromDate.HasValue)
            {
                returnsQuery = returnsQuery.Where(r =>
                    r.ReturnDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                returnsQuery = returnsQuery.Where(r =>
                    r.ReturnDate < endDate);
            }

            decimal totalRefunds = await returnsQuery
                .SumAsync(r => (decimal?)r.RefundAmount) ?? 0;

            var costQuery =
                from saleItem in _context.SaleItems
                join sale in _context.Sales
                    on saleItem.SaleID equals sale.SaleID
                join product in _context.Products
                    on saleItem.ProductID equals product.ProductID
                where sale.Status == "Completed"
                select new
                {
                    sale.SaleDate,
                    Cost = saleItem.Quantity * product.PurchasePrice
                };

            if (fromDate.HasValue)
            {
                costQuery = costQuery.Where(x =>
                    x.SaleDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                costQuery = costQuery.Where(x =>
                    x.SaleDate < endDate);
            }

            decimal estimatedCost = await costQuery
                .SumAsync(x => (decimal?)x.Cost) ?? 0;

            var expensesQuery = _context.Expenses.AsQueryable();

            if (fromDate.HasValue)
            {
                expensesQuery = expensesQuery.Where(e =>
                    e.ExpenseDate >= fromDate.Value.Date);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                expensesQuery = expensesQuery.Where(e =>
                    e.ExpenseDate < endDate);
            }

            decimal totalExpenses = await expensesQuery
                .SumAsync(e => (decimal?)e.Amount) ?? 0;

            decimal netSales = totalSales - totalRefunds;
            decimal estimatedProfit = netSales - estimatedCost;

            return new ProfitReport
            {
                TotalSales = totalSales,
                TotalRefunds = totalRefunds,
                NetSales = netSales,
                EstimatedCost = estimatedCost,
                EstimatedProfit = estimatedProfit,
                TotalExpenses = totalExpenses,
                EstimatedProfitAfterExpenses =
                    estimatedProfit - totalExpenses
            };
        }
    }
}