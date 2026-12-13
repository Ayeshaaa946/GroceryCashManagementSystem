
namespace GroceryCashManagement.API.DTOs
{
    public class StockMovementResponseDto
    {
        public int MovementID { get; set; }
        public int ProductID { get; set; }
        public string ProductName { get; set; } = null!;
        public int UserID { get; set; }
        public string MovementType { get; set; } = null!;
        public decimal Quantity { get; set; }
        public DateTime? MovementDate { get; set; }
        public int? ReferenceID { get; set; }
    }
}
