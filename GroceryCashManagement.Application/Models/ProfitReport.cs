namespace GroceryCashManagement.Application.Models
{
    public class ProfitReport
    {
        public decimal TotalSales { get; set; }
        public decimal TotalRefunds { get; set; }
        public decimal NetSales { get; set; }
        public decimal EstimatedCost { get; set; }
        public decimal EstimatedProfit { get; set; }
        public decimal TotalExpenses { get; set; }
        public decimal EstimatedProfitAfterExpenses { get; set; }
    }
}