
using System.Net.ServerSentEvents;

namespace GroceryCashManagement.Domain.Entities;

public class Sale
{
    public int SaleID { get; set; }
    public int UserID { get; set; }
    public int? SessionID { get; set; }
    public DateTime? SaleDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = null!;

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<SaleItem> SaleItems { get; set; } = new List<SaleItem>();
    public virtual ICollection<SalesReturn> SalesReturns { get; set; } = new List<SalesReturn>();
    public virtual CashSession? Session { get; set; }
    public virtual User User { get; set; } = null!;
}
