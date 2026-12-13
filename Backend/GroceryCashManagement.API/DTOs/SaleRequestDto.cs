
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class SaleRequestDto
    {
        public int? SessionID { get; set; }

        [Required]
        [MinLength(1,
            ErrorMessage = "A sale must contain at least one product.")]
        public List<SaleItemRequestDto> Items { get; set; } = new();
    }
}
