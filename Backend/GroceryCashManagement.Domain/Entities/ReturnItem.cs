
using System.Net.ServerSentEvents;

namespace GroceryCashManagement.Domain.Entities;

public class ReturnItem
{
    public int ReturnItemID { get; set; }
    public int ReturnID { get; set; }
    public int SaleItemID { get; set; }
    public int ProductID { get; set; }
    public decimal Quantity { get; set; }
    public decimal RefundAmount { get; set; }
    public string ReturnCondition { get; set; } = null!;

    public virtual Product Product { get; set; } = null!;
    public virtual SalesReturn Return { get; set; } = null!;
    public virtual SaleItem SaleItem { get; set; } = null!;
}
