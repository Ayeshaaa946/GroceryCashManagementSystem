
namespace GroceryCashManagement.Domain.Entities;

public class CashSession
{
    public int SessionID { get; set; }
    public int UserID { get; set; }
    public decimal OpeningBalance { get; set; }
    public decimal? ClosingBalance { get; set; }
    public DateTime? OpenedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    public decimal? ExpectedCash { get; set; }

    public virtual ICollection<Expense> Expenses { get; set; } = new List<Expense>();
    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<Sale> Sales { get; set; } = new List<Sale>();
    public virtual User User { get; set; } = null!;
}
