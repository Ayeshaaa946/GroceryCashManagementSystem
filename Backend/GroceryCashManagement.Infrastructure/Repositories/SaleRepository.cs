
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class SaleRepository : ISaleRepository
    {
        private readonly GroceryDbContext _context;

        public SaleRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Sale>> GetAllSalesAsync()
        {
            return await _context.Sales
                .Include(s => s.SaleItems)
                .OrderByDescending(s => s.SaleDate)
                .ToListAsync();
        }

        public async Task<Sale?> GetSaleByIdAsync(int id)
        {
            return await _context.Sales
                .Include(s => s.SaleItems)
                .FirstOrDefaultAsync(s => s.SaleID == id);
        }

        public async Task<Sale> CompleteSaleAsync(
            Sale sale,
            List<SaleItem> saleItems)
        {
            bool userExists = await _context.Users
                .AnyAsync(u => u.UserID == sale.UserID);

            if (!userExists)
                throw new InvalidOperationException(
                    "User does not exist.");

            if (saleItems == null || saleItems.Count == 0)
                throw new InvalidOperationException(
                    "A sale must contain at least one product.");

            // Validate that the session belongs to this cashier.
            if (sale.SessionID.HasValue)
            {
                var session = await _context.CashSessions
                    .FirstOrDefaultAsync(s =>
                        s.SessionID == sale.SessionID.Value &&
                        s.UserID == sale.UserID &&
                        s.ClosedAt == null);

                if (session == null)
                    throw new InvalidOperationException(
                        "The cash session does not exist, is closed, or does not belong to this cashier.");
            }

            using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                decimal totalAmount = 0;

                foreach (var item in saleItems)
                {
                    if (item.Quantity <= 0)
                        throw new InvalidOperationException(
                            "Product quantity must be greater than zero.");

                    var product = await _context.Products
                        .FirstOrDefaultAsync(
                            p => p.ProductID == item.ProductID);

                    if (product == null)
                        throw new InvalidOperationException(
                            $"Product ID {item.ProductID} does not exist.");

                    var inventory = await _context.Inventories
                        .FirstOrDefaultAsync(
                            i => i.ProductID == item.ProductID);

                    if (inventory == null ||
                        inventory.Quantity < item.Quantity)
                    {
                        throw new InvalidOperationException(
                            $"Insufficient stock for {product.ProductName}.");
                    }

                    item.UnitPrice = product.SellingPrice;
                    item.Subtotal = item.Quantity * item.UnitPrice;

                    totalAmount += item.Subtotal;
                }

                sale.SaleDate = DateTime.Now;
                sale.TotalAmount = totalAmount;
                sale.Status = "Completed";

                await _context.Sales.AddAsync(sale);
                await _context.SaveChangesAsync();

                foreach (var item in saleItems)
                {
                    item.SaleID = sale.SaleID;

                    await _context.SaleItems.AddAsync(item);

                    var inventory = await _context.Inventories
                        .FirstAsync(
                            i => i.ProductID == item.ProductID);

                    inventory.Quantity -= item.Quantity;

                    StockMovement movement = new StockMovement
                    {
                        ProductID = item.ProductID,
                        UserID = sale.UserID,
                        MovementType = "Sale",
                        Quantity = item.Quantity,
                        MovementDate = DateTime.Now,
                        ReferenceID = sale.SaleID
                    };

                    await _context.StockMovements.AddAsync(movement);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return sale;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
