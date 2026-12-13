namespace GroceryCashManagement.Application.Models
{
    public class DashboardSummary
    {
        public int TodaysSales { get; set; }
        public decimal TodaysRevenue { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalProducts { get; set; }
        public int LowStockProducts { get; set; }
        public List<RecentTransactionSummary> RecentTransactions { get; set; } = new();
    }

    public class RecentTransactionSummary
    {
        public int SaleID { get; set; }
        public DateTime? SaleDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string? Status { get; set; }
    }
}