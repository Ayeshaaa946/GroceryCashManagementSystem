
namespace GroceryCashManagement.API.DTOs
{
    public class ReturnResponseDto
    {
        public int ReturnID { get; set; }

        public int SaleID { get; set; }

        public int UserID { get; set; }

        public DateTime? ReturnDate { get; set; }

        public decimal RefundAmount { get; set; }

        public string RefundMethod { get; set; } = string.Empty;

        public List<ReturnItemResponseDto> Items { get; set; } = new();
    }

    public class ReturnItemResponseDto
    {
        public int SaleItemID { get; set; }

        public int ProductID { get; set; }

        public decimal Quantity { get; set; }

        public decimal RefundAmount { get; set; }

        public string ReturnCondition { get; set; } = string.Empty;
    }
}
