
namespace GroceryCashManagement.Domain.Entities;

public class SaleItem
{
    public int SaleItemID { get; set; }
    public int SaleID { get; set; }
    public int ProductID { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Subtotal { get; set; }

    public virtual Product Product { get; set; } = null!;
    public virtual ICollection<ReturnItem> ReturnItems { get; set; } = new List<ReturnItem>();
    public virtual Sale Sale { get; set; } = null!;
}
