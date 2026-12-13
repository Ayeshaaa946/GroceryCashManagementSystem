
namespace GroceryCashManagement.Domain.Entities;

public class Inventory
{
    public int InventoryID { get; set; }

    public int ProductID { get; set; }

    public decimal Quantity { get; set; }

    public int ReorderLevel { get; set; }

    public virtual Product Product { get; set; } = null!;
}
