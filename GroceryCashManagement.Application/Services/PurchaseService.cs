
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class PurchaseService : IPurchaseService
    {
        private readonly IPurchaseRepository _purchaseRepository;

        public PurchaseService(IPurchaseRepository purchaseRepository)
        {
            _purchaseRepository = purchaseRepository;
        }

        public async Task<List<Purchase>> GetAllPurchasesAsync()
        {
            return await _purchaseRepository.GetAllPurchasesAsync();
        }

        public async Task<Purchase?> GetPurchaseByIdAsync(int id)
        {
            return await _purchaseRepository.GetPurchaseByIdAsync(id);
        }

        public async Task<Purchase> AddPurchaseAsync(
            Purchase purchase,
            List<PurchaseItem> purchaseItems)
        {
            return await _purchaseRepository.AddPurchaseAsync(
                purchase,
                purchaseItems);
        }
    }
}
