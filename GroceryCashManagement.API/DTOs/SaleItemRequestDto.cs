
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class SaleItemRequestDto
    {
        [Range(1, int.MaxValue,
            ErrorMessage = "Please select a valid product.")]
        public int ProductID { get; set; }

        [Range(typeof(decimal), "0.01", "999999999",
            ErrorMessage = "Quantity must be greater than zero.")]
        public decimal Quantity { get; set; }
    }
}
