
namespace GroceryCashManagement.API.DTOs
{
    public class SaleResponseDto
    {
        public int SaleID { get; set; }

        public int UserID { get; set; }

        public int? SessionID { get; set; }

        public DateTime? SaleDate { get; set; }

        public decimal TotalAmount { get; set; }

        public string Status { get; set; } = string.Empty;

        public List<SaleItemResponseDto> Items { get; set; } = new();
    }

    public class SaleItemResponseDto
    {
        public int SaleItemID { get; set; }

        public int ProductID { get; set; }

        public decimal Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal Subtotal { get; set; }
    }
}
