
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class AddExpenseDto
    {
        [Range(1, int.MaxValue)]
        public int SessionID { get; set; }

        [Range(1, int.MaxValue)]
        public int UserID { get; set; }

        [Required]
        [StringLength(200)]
        public string Description { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Amount { get; set; }
    }
}
