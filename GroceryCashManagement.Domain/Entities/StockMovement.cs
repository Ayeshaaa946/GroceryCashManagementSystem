
namespace GroceryCashManagement.Domain.Entities;

public class StockMovement
{
    public int MovementID { get; set; }
    public int ProductID { get; set; }
    public int UserID { get; set; }
    public string MovementType { get; set; } = null!;
    public decimal Quantity { get; set; }
    public DateTime? MovementDate { get; set; }
    public int? ReferenceID { get; set; }

    public virtual Product Product { get; set; } = null!;
    public virtual User User { get; set; } = null!;
}
