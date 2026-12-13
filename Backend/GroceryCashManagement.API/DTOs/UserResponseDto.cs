
namespace GroceryCashManagement.API.DTOs
{
    public class UserResponseDto
    {
        public int UserID { get; set; }

        public string FullName { get; set; } = null!;

        public string Username { get; set; } = null!;

        public int RoleID { get; set; }

        public string RoleName { get; set; } = null!;
    }
}
