
namespace GroceryCashManagement.Domain.Entities;

public class Payment
{
    public int PaymentID { get; set; }
    public int? SaleID { get; set; }
    public int? PurchaseID { get; set; }
    public int? ReturnID { get; set; }
    public int? SessionID { get; set; }
    public string PaymentMethod { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateTime? PaymentDate { get; set; }

    public virtual Purchase? Purchase { get; set; }
    public virtual SalesReturn? Return { get; set; }
    public virtual Sale? Sale { get; set; }
    public virtual CashSession? Session { get; set; }
}
