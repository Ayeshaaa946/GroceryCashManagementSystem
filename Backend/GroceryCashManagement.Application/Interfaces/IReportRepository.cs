using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IReportRepository
    {
        Task<List<SalesReportRow>> GetSalesReportAsync(
            DateTime? fromDate, DateTime? toDate);

        Task<List<PurchaseReportRow>> GetPurchaseReportAsync(
            DateTime? fromDate, DateTime? toDate);

        Task<List<InventoryReportRow>> GetInventoryReportAsync();

        Task<List<ExpenseReportRow>> GetExpenseReportAsync(
            DateTime? fromDate, DateTime? toDate);

        Task<List<ReturnReportRow>> GetReturnsReportAsync(
            DateTime? fromDate, DateTime? toDate);

        Task<ProfitReport> GetProfitReportAsync(
            DateTime? fromDate, DateTime? toDate);
    }
}