
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class PurchaseRequestDto
    {
        [Range(1, int.MaxValue,
            ErrorMessage = "Please select a valid supplier.")]
        public int SupplierID { get; set; }

        [Range(1, int.MaxValue,
            ErrorMessage = "Please select a valid user.")]
        public int UserID { get; set; }

        [Required]
        [MinLength(1,
            ErrorMessage = "A purchase must contain at least one item.")]
        public List<PurchaseItemRequestDto> Items { get; set; } = new();
    }
}
