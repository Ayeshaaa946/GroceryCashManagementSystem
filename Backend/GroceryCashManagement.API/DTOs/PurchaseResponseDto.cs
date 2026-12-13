
namespace GroceryCashManagement.API.DTOs
{
    public class PurchaseResponseDto
    {
        public int PurchaseID { get; set; }

        public int SupplierID { get; set; }

        public int UserID { get; set; }

        public DateTime? PurchaseDate { get; set; }

        public decimal TotalAmount { get; set; }

        public string Status { get; set; } = string.Empty;

        public List<PurchaseItemResponseDto> Items { get; set; } = new();
    }

    public class PurchaseItemResponseDto
    {
        public int PurchaseItemID { get; set; }

        public int ProductID { get; set; }

        public decimal Quantity { get; set; }

        public decimal UnitCost { get; set; }

        public decimal Subtotal { get; set; }
    }
}
