
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class SupplierRequestDto
    {
        [Required(ErrorMessage = "Supplier name is required.")]
        [StringLength(100)]
        public string SupplierName { get; set; } = string.Empty;

        [StringLength(20)]
        public string? Phone { get; set; }

        [StringLength(200)]
        public string? Address { get; set; }
    }
}
