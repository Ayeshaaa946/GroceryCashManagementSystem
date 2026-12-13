using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Services
{
    public class ReportService : IReportService
    {
        private readonly IReportRepository _repository;

        public ReportService(IReportRepository repository)
        {
            _repository = repository;
        }

        private static void ValidateDates(
            DateTime? fromDate, DateTime? toDate)
        {
            if (fromDate.HasValue &&
                toDate.HasValue &&
                fromDate.Value.Date > toDate.Value.Date)
            {
                throw new InvalidOperationException(
                    "Start date cannot be later than end date.");
            }
        }

        public async Task<List<SalesReportRow>> GetSalesReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            ValidateDates(fromDate, toDate);

            return await _repository.GetSalesReportAsync(
                fromDate, toDate);
        }

        public async Task<List<PurchaseReportRow>> GetPurchaseReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            ValidateDates(fromDate, toDate);

            return await _repository.GetPurchaseReportAsync(
                fromDate, toDate);
        }

        public async Task<List<InventoryReportRow>> GetInventoryReportAsync()
        {
            return await _repository.GetInventoryReportAsync();
        }

        public async Task<List<ExpenseReportRow>> GetExpenseReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            ValidateDates(fromDate, toDate);

            return await _repository.GetExpenseReportAsync(
                fromDate, toDate);
        }

        public async Task<List<ReturnReportRow>> GetReturnsReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            ValidateDates(fromDate, toDate);

            return await _repository.GetReturnsReportAsync(
                fromDate, toDate);
        }

        public async Task<ProfitReport> GetProfitReportAsync(
            DateTime? fromDate, DateTime? toDate)
        {
            ValidateDates(fromDate, toDate);

            return await _repository.GetProfitReportAsync(
                fromDate, toDate);
        }
    }
}