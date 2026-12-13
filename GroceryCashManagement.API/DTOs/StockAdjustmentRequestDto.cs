
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class StockAdjustmentRequestDto
    {
        [Range(1, int.MaxValue,
            ErrorMessage = "Please select a valid product.")]
        public int ProductID { get; set; }

        [Range(typeof(decimal), "0.001", "999999999",
            ErrorMessage = "Quantity must be greater than zero.")]
        public decimal Quantity { get; set; }

        [Required]
        [RegularExpression("^(Increase|Decrease)$",
            ErrorMessage = "Adjustment type must be Increase or Decrease.")]
        public string AdjustmentType { get; set; } = null!;
    }
}
