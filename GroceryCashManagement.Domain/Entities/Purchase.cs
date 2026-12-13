
namespace GroceryCashManagement.Domain.Entities;

public class Purchase
{
    public int PurchaseID { get; set; }
    public int SupplierID { get; set; }
    public int UserID { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = null!;

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<PurchaseItem> PurchaseItems { get; set; } = new List<PurchaseItem>();
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual User User { get; set; } = null!;
}
