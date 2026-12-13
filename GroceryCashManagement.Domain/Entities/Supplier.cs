namespace GroceryCashManagement.Domain.Entities;

public class Supplier
{
    public int SupplierID { get; set; }

    public string SupplierName { get; set; } = null!;

    public string? Phone { get; set; }

    public string? Address { get; set; }

    public virtual ICollection<Purchase> Purchases { get; set; } = new List<Purchase>();
}