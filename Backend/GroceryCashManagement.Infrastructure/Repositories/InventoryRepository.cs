
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class InventoryRepository : IInventoryRepository
    {
        private readonly GroceryDbContext _context;

        public InventoryRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Inventory>> GetAllInventoryAsync()
        {
            return await _context.Inventories
                .OrderBy(i => i.ProductID)
                .ToListAsync();
        }

        public async Task<Inventory?> GetInventoryByProductIdAsync(int productId)
        {
            return await _context.Inventories
                .FirstOrDefaultAsync(i => i.ProductID == productId);
        }

        public async Task<List<Inventory>> GetLowStockProductsAsync()
        {
            return await _context.Inventories
                .Where(i => i.Quantity <= i.ReorderLevel)
                .OrderBy(i => i.Quantity)
                .ToListAsync();
        }

        public async Task<Inventory> AdjustStockAsync(
            int productId,
            int userId,
            decimal quantity,
            string adjustmentType)
        {
            if (quantity <= 0)
                throw new InvalidOperationException(
                    "Adjustment quantity must be greater than zero.");

            if (adjustmentType != "Increase" &&
                adjustmentType != "Decrease")
                throw new InvalidOperationException(
                    "Adjustment type must be Increase or Decrease.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                bool userExists = await _context.Users
                    .AnyAsync(u => u.UserID == userId);

                if (!userExists)
                    throw new InvalidOperationException("User does not exist.");

                bool productExists = await _context.Products
                    .AnyAsync(p => p.ProductID == productId);

                if (!productExists)
                    throw new InvalidOperationException("Product does not exist.");

                var inventory = await _context.Inventories
                    .FirstOrDefaultAsync(i => i.ProductID == productId);

                if (inventory == null)
                {
                    if (adjustmentType == "Decrease")
                        throw new InvalidOperationException(
                            "Inventory record does not exist.");

                    inventory = new Inventory
                    {
                        ProductID = productId,
                        Quantity = 0,
                        ReorderLevel = 5
                    };

                    await _context.Inventories.AddAsync(inventory);
                }

                if (adjustmentType == "Increase")
                {
                    inventory.Quantity += quantity;
                }
                else
                {
                    if (inventory.Quantity < quantity)
                        throw new InvalidOperationException(
                            "Insufficient stock. Stock cannot become negative.");

                    inventory.Quantity -= quantity;
                }

                var movement = new StockMovement
                {
                    ProductID = productId,
                    UserID = userId,
                    MovementType = adjustmentType == "Increase"
                        ? "ManualIncrease"
                        : "ManualDecrease",
                    Quantity = quantity,
                    MovementDate = DateTime.Now,
                    ReferenceID = null
                };

                await _context.StockMovements.AddAsync(movement);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return inventory;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<Inventory> RecordDamagedStockAsync(
            int productId,
            int userId,
            decimal quantity)
        {
            if (quantity <= 0)
                throw new InvalidOperationException(
                    "Damaged quantity must be greater than zero.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                bool userExists = await _context.Users
                    .AnyAsync(u => u.UserID == userId);

                if (!userExists)
                    throw new InvalidOperationException("User does not exist.");

                bool productExists = await _context.Products
                    .AnyAsync(p => p.ProductID == productId);

                if (!productExists)
                    throw new InvalidOperationException("Product does not exist.");

                var inventory = await _context.Inventories
                    .FirstOrDefaultAsync(i => i.ProductID == productId);

                if (inventory == null)
                    throw new InvalidOperationException(
                        "Inventory record does not exist.");

                if (inventory.Quantity < quantity)
                    throw new InvalidOperationException(
                        "Insufficient stock to record damaged quantity.");

                inventory.Quantity -= quantity;

                var movement = new StockMovement
                {
                    ProductID = productId,
                    UserID = userId,
                    MovementType = "DamagedStock",
                    Quantity = quantity,
                    MovementDate = DateTime.Now,
                    ReferenceID = null
                };

                await _context.StockMovements.AddAsync(movement);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return inventory;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<List<StockMovement>> GetStockMovementsAsync()
        {
            return await _context.StockMovements
                .Include(sm => sm.Product)
                .Include(sm => sm.User)
                .OrderByDescending(sm => sm.MovementDate)
                .ToListAsync();
        }
    }
}
