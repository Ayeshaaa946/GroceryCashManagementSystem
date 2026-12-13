
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class ReturnItemRequestDto
    {
        [Range(1, int.MaxValue)]
        public int SaleItemID { get; set; }

        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Quantity { get; set; }

        [Required]
        [RegularExpression("^(Saleable|Damaged)$",
            ErrorMessage = "Condition must be Saleable or Damaged.")]
        public string ReturnCondition { get; set; } = "Saleable";
    }
}
