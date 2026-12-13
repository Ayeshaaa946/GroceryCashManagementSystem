
namespace GroceryCashManagement.Domain.Entities;

public class PurchaseItem
{
    public int PurchaseItemID { get; set; }
    public int PurchaseID { get; set; }
    public int ProductID { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public decimal Subtotal { get; set; }

    public virtual Product Product { get; set; } = null!;
    public virtual Purchase Purchase { get; set; } = null!;
}
