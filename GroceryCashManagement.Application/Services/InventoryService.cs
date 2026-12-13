
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly IInventoryRepository _inventoryRepository;

        public InventoryService(IInventoryRepository inventoryRepository)
        {
            _inventoryRepository = inventoryRepository;
        }

        public async Task<List<Inventory>> GetAllInventoryAsync()
        {
            return await _inventoryRepository.GetAllInventoryAsync();
        }

        public async Task<Inventory?> GetInventoryByProductIdAsync(int productId)
        {
            return await _inventoryRepository.GetInventoryByProductIdAsync(productId);
        }

        public async Task<List<Inventory>> GetLowStockProductsAsync()
        {
            return await _inventoryRepository.GetLowStockProductsAsync();
        }

        public async Task<Inventory> AdjustStockAsync(
            int productId,
            int userId,
            decimal quantity,
            string adjustmentType)
        {
            return await _inventoryRepository.AdjustStockAsync(
                productId,
                userId,
                quantity,
                adjustmentType);
        }

        public async Task<Inventory> RecordDamagedStockAsync(
            int productId,
            int userId,
            decimal quantity)
        {
            return await _inventoryRepository.RecordDamagedStockAsync(
                productId,
                userId,
                quantity);
        }

        public async Task<List<StockMovement>> GetStockMovementsAsync()
        {
            return await _inventoryRepository.GetStockMovementsAsync();
        }
    }
}
