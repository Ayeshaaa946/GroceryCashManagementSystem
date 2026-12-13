
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IInventoryRepository
    {
        Task<List<Inventory>> GetAllInventoryAsync();

        Task<Inventory?> GetInventoryByProductIdAsync(int productId);

        Task<List<Inventory>> GetLowStockProductsAsync();

        Task<Inventory> AdjustStockAsync(
            int productId,
            int userId,
            decimal quantity,
            string adjustmentType);

        Task<Inventory> RecordDamagedStockAsync(
            int productId,
            int userId,
            decimal quantity);

        Task<List<StockMovement>> GetStockMovementsAsync();
    }
}
