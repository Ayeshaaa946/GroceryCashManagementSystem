
namespace GroceryCashManagement.Domain.Entities;

public class SalesReturn
{
    public int ReturnID { get; set; }
    public int SaleID { get; set; }
    public int UserID { get; set; }
    public DateTime? ReturnDate { get; set; }
    public decimal RefundAmount { get; set; }

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<ReturnItem> ReturnItems { get; set; } = new List<ReturnItem>();
    public virtual Sale Sale { get; set; } = null!;
    public virtual User User { get; set; } = null!;
}
