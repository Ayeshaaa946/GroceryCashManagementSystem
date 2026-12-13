namespace GroceryCashManagement.Application.Models
{
    public class PurchaseReportRow
    {
        public int PurchaseID { get; set; }
        public int? SupplierID { get; set; }
        public DateTime? PurchaseDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string? Status { get; set; }
    }
}