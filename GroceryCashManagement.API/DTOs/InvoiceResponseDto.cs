
namespace GroceryCashManagement.API.DTOs
{
    public class InvoiceResponseDto
    {
        public string InvoiceNumber { get; set; } = string.Empty;

        public int SaleID { get; set; }

        public int UserID { get; set; }

        public DateTime? InvoiceDate { get; set; }

        public decimal TotalAmount { get; set; }

        public string Status { get; set; } = string.Empty;

        public string PaymentStatus { get; set; } = "Unpaid";

        public string? PaymentMethod { get; set; }

        public decimal AmountPaid { get; set; }

        public List<InvoiceItemResponseDto> Items { get; set; } = new();
    }
}
