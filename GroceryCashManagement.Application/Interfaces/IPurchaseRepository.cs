
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IPurchaseRepository
    {
        Task<List<Purchase>> GetAllPurchasesAsync();
        Task<Purchase?> GetPurchaseByIdAsync(int id);
        Task<Purchase> AddPurchaseAsync(
            Purchase purchase,
            List<PurchaseItem> purchaseItems);
    }
}
