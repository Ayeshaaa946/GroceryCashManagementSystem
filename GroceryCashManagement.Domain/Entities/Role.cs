
namespace GroceryCashManagement.Domain.Entities;

public class Role
{
    public int RoleID { get; set; }
    public string RoleName { get; set; } = null!;

    public virtual ICollection<User> Users { get; set; } = new List<User>();
}
