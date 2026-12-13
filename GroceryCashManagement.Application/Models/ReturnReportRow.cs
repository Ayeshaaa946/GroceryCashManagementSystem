namespace GroceryCashManagement.Application.Models
{
    public class ReturnReportRow
    {
        public int ReturnID { get; set; }
        public int SaleID { get; set; }
        public DateTime? ReturnDate { get; set; }
        public decimal RefundAmount { get; set; }
    }
}