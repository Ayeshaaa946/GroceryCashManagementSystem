
namespace GroceryCashManagement.Domain.Entities;

public class User
{
    public int UserID { get; set; }
    public string FullName { get; set; } = null!;
    public string Username { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public int RoleID { get; set; }

    public virtual ICollection<CashSession> CashSessions { get; set; } = new List<CashSession>();
    public virtual ICollection<Expense> Expenses { get; set; } = new List<Expense>();
    public virtual ICollection<Purchase> Purchases { get; set; } = new List<Purchase>();
    public virtual Role Role { get; set; } = null!;
    public virtual ICollection<Sale> Sales { get; set; } = new List<Sale>();
    public virtual ICollection<SalesReturn> SalesReturns { get; set; } = new List<SalesReturn>();
    public virtual ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();
}
