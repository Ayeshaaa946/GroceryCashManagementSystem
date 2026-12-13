
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class ReturnRequestDto
    {
        [Range(1, int.MaxValue)]
        public int SaleID { get; set; }

        [Required]
        [RegularExpression("^(Cash|Card)$",
            ErrorMessage = "Refund method must be Cash or Card.")]
        public string RefundMethod { get; set; } = "Cash";

        [Required]
        [MinLength(1, ErrorMessage = "Add at least one return item.")]
        public List<ReturnItemRequestDto> Items { get; set; } = new();
    }
}
