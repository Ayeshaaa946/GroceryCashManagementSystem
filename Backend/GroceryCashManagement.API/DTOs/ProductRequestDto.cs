
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class ProductRequestDto
    {
        [Required(ErrorMessage = "Product name is required.")]
        [StringLength(100)]
        public string ProductName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please select a category.")]
        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid category.")]
        public int CategoryID { get; set; }

        [StringLength(50)]
        public string? Barcode { get; set; }

        [Range(typeof(decimal), "0.01", "999999999",
            ErrorMessage = "Purchase price must be greater than zero.")]
        public decimal PurchasePrice { get; set; }

        [Range(typeof(decimal), "0.01", "999999999",
            ErrorMessage = "Selling price must be greater than zero.")]
        public decimal SellingPrice { get; set; }

        [Required(ErrorMessage = "Unit is required.")]
        [StringLength(20)]
        public string Unit { get; set; } = "Piece";
    }
}
