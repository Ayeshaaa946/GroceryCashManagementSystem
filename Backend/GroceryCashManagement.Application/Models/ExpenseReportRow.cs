namespace GroceryCashManagement.Application.Models
{
    public class ExpenseReportRow
    {
        public int ExpenseID { get; set; }
        public int UserID { get; set; }
        public int? SessionID { get; set; }
        public string? Description { get; set; }
        public decimal Amount { get; set; }
        public DateTime? ExpenseDate { get; set; }
    }
}