
namespace GroceryCashManagement.API.DTOs
{
    public class PaymentResponseDto
    {
        public int PaymentID { get; set; }

        public int SaleID { get; set; }

        public string PaymentMethod { get; set; } = string.Empty;

        public decimal Amount { get; set; }

        public decimal? AmountReceived { get; set; }

        public decimal Change { get; set; }

        public DateTime? PaymentDate { get; set; }
    }
}
