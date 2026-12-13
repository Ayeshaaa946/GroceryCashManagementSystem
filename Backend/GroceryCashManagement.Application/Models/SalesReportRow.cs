namespace GroceryCashManagement.Application.Models
{
    public class SalesReportRow
    {
        public int SaleID { get; set; }
        public DateTime? SaleDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string? Status { get; set; }
    }
}