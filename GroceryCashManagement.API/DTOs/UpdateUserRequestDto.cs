
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class UpdateUserRequestDto
    {
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = null!;

        [Required]
        [StringLength(50)]
        public string Username { get; set; } = null!;

        [MinLength(6)]
        public string? Password { get; set; }

        [Range(1, int.MaxValue)]
        public int RoleID { get; set; }
    }
}
