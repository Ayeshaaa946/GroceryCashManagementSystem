namespace GroceryCashManagement.Application.Models
{
    public class InventoryReportRow
    {
        public int ProductID { get; set; }
        public string? ProductName { get; set; }
        public decimal Quantity { get; set; }
        public decimal ReorderLevel { get; set; }
        public string? StockStatus { get; set; }
    }
}