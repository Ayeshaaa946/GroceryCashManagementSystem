
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class PurchaseRepository : IPurchaseRepository
    {
        private readonly GroceryDbContext _context;

        public PurchaseRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Purchase>> GetAllPurchasesAsync()
        {
            return await _context.Purchases
                .Include(p => p.PurchaseItems)
                .OrderByDescending(p => p.PurchaseDate)
                .ToListAsync();
        }

        public async Task<Purchase?> GetPurchaseByIdAsync(int id)
        {
            return await _context.Purchases
                .Include(p => p.PurchaseItems)
                .FirstOrDefaultAsync(p => p.PurchaseID == id);
        }

        public async Task<Purchase> AddPurchaseAsync(
            Purchase purchase,
            List<PurchaseItem> purchaseItems)
        {
            bool supplierExists = await _context.Suppliers
                .AnyAsync(s => s.SupplierID == purchase.SupplierID);

            if (!supplierExists)
                throw new InvalidOperationException("Supplier does not exist.");

            bool userExists = await _context.Users
                .AnyAsync(u => u.UserID == purchase.UserID);

            if (!userExists)
                throw new InvalidOperationException("User does not exist.");

            if (purchaseItems == null || purchaseItems.Count == 0)
                throw new InvalidOperationException(
                    "A purchase must contain at least one product.");

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                decimal totalAmount = 0;

                foreach (var item in purchaseItems)
                {
                    if (item.Quantity <= 0 || item.UnitCost <= 0)
                        throw new InvalidOperationException(
                            "Quantity and unit cost must be greater than zero.");

                    bool productExists = await _context.Products
                        .AnyAsync(p => p.ProductID == item.ProductID);

                    if (!productExists)
                        throw new InvalidOperationException(
                            $"Product ID {item.ProductID} does not exist.");

                    item.Subtotal = item.Quantity * item.UnitCost;
                    totalAmount += item.Subtotal;
                }

                purchase.PurchaseDate = DateTime.Now;
                purchase.TotalAmount = totalAmount;
                purchase.Status = "Completed";

                await _context.Purchases.AddAsync(purchase);
                await _context.SaveChangesAsync();

                foreach (var item in purchaseItems)
                {
                    item.PurchaseID = purchase.PurchaseID;

                    await _context.PurchaseItems.AddAsync(item);

                    var inventory = await _context.Inventories
                        .FirstOrDefaultAsync(i => i.ProductID == item.ProductID);

                    if (inventory == null)
                    {
                        inventory = new Inventory
                        {
                            ProductID = item.ProductID,
                            Quantity = item.Quantity,
                            ReorderLevel = 5
                        };

                        await _context.Inventories.AddAsync(inventory);
                    }
                    else
                    {
                        inventory.Quantity += item.Quantity;
                    }

                    StockMovement movement = new StockMovement
                    {
                        ProductID = item.ProductID,
                        UserID = purchase.UserID,
                        MovementType = "Purchase",
                        Quantity = item.Quantity,
                        MovementDate = DateTime.Now,
                        ReferenceID = purchase.PurchaseID
                    };

                    await _context.StockMovements.AddAsync(movement);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return purchase;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
