
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class PaymentRequestDto
    {
        [Range(1, int.MaxValue,
            ErrorMessage = "Please provide a valid sale ID.")]
        public int SaleID { get; set; }

        [Required]
        [RegularExpression("^(Cash|Card)$",
            ErrorMessage = "Payment method must be Cash or Card.")]
        public string PaymentMethod { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "999999999",
            ErrorMessage = "Amount must be greater than zero.")]
        public decimal Amount { get; set; }

        // Amount handed over by the customer for cash payment.
        public decimal? AmountReceived { get; set; }
    }
}
