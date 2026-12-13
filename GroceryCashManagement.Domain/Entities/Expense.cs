
namespace GroceryCashManagement.Domain.Entities;

public class Expense
{
    public int ExpenseID { get; set; }
    public int? SessionID { get; set; }
    public int UserID { get; set; }
    public string Description { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateTime? ExpenseDate { get; set; }

    public virtual CashSession? Session { get; set; }
    public virtual User User { get; set; } = null!;
}
