
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class ReturnRepository : IReturnRepository
    {
        private readonly GroceryDbContext _context;

        public ReturnRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<SalesReturn>> GetAllReturnsAsync()
        {
            return await _context.SalesReturns
                .Include(r => r.ReturnItems)
                .Include(r => r.Payments)
                .OrderByDescending(r => r.ReturnDate)
                .ToListAsync();
        }

        public async Task<SalesReturn?> GetReturnByIdAsync(int id)
        {
            return await _context.SalesReturns
                .Include(r => r.ReturnItems)
                .Include(r => r.Payments)
                .FirstOrDefaultAsync(r => r.ReturnID == id);
        }

        public async Task<SalesReturn> ProcessReturnAsync(
            int saleId,
            int userId,
            string refundMethod,
            List<ReturnItem> items)
        {
            if (items == null || items.Count == 0)
                throw new InvalidOperationException(
                    "At least one return item is required.");

            if (items.Any(i => i.Quantity <= 0))
                throw new InvalidOperationException(
                    "Return quantity must be greater than zero.");

            if (items.GroupBy(i => i.SaleItemID).Any(g => g.Count() > 1))
                throw new InvalidOperationException(
                    "The same sale item cannot be added more than once.");

            if (refundMethod != "Cash" && refundMethod != "Card")
                throw new InvalidOperationException(
                    "Refund method must be Cash or Card.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                bool userExists = await _context.Users
                    .AnyAsync(u => u.UserID == userId);

                if (!userExists)
                    throw new InvalidOperationException(
                        "Cashier does not exist.");

                // A cash refund must belong to the refunding
                // cashier's currently open cash session.
                CashSession? cashSession = null;

                if (refundMethod == "Cash")
                {
                    cashSession = await _context.CashSessions
                        .Where(s =>
                            s.UserID == userId &&
                            s.ClosedAt == null)
                        .OrderByDescending(s => s.SessionID)
                        .FirstOrDefaultAsync();

                    if (cashSession == null)
                        throw new InvalidOperationException(
                            "Open a cash session before processing a cash refund.");
                }

                var sale = await _context.Sales
                    .Include(s => s.SaleItems)
                    .FirstOrDefaultAsync(s =>
                        s.SaleID == saleId &&
                        s.Status == "Completed");

                if (sale == null)
                    throw new InvalidOperationException(
                        "Completed sale not found.");

                decimal totalRefund = 0;

                var processedItems = new List<ReturnItem>();

                foreach (var requestedItem in items)
                {
                    if (requestedItem.ReturnCondition != "Saleable" &&
                        requestedItem.ReturnCondition != "Damaged")
                    {
                        throw new InvalidOperationException(
                            "Return condition must be Saleable or Damaged.");
                    }

                    var saleItem = sale.SaleItems.FirstOrDefault(
                        si => si.SaleItemID == requestedItem.SaleItemID);

                    if (saleItem == null)
                        throw new InvalidOperationException(
                            "Sale item does not belong to this sale.");

                    decimal previouslyReturned =
                        await _context.ReturnItems
                            .Where(ri =>
                                ri.SaleItemID == saleItem.SaleItemID)
                            .SumAsync(ri => (decimal?)ri.Quantity) ?? 0;

                    decimal remainingQuantity =
                        saleItem.Quantity - previouslyReturned;

                    if (requestedItem.Quantity > remainingQuantity)
                        throw new InvalidOperationException(
                            $"Only {remainingQuantity} quantity remains returnable for Sale Item {saleItem.SaleItemID}.");

                    decimal itemRefund = Math.Round(
                        requestedItem.Quantity * saleItem.UnitPrice,
                        2,
                        MidpointRounding.AwayFromZero);

                    totalRefund += itemRefund;

                    processedItems.Add(new ReturnItem
                    {
                        SaleItemID = saleItem.SaleItemID,
                        ProductID = saleItem.ProductID,
                        Quantity = requestedItem.Quantity,
                        RefundAmount = itemRefund,
                        ReturnCondition = requestedItem.ReturnCondition
                    });
                }

                totalRefund = Math.Round(
                    totalRefund,
                    2,
                    MidpointRounding.AwayFromZero);

                var salesReturn = new SalesReturn
                {
                    SaleID = saleId,
                    UserID = userId,
                    ReturnDate = DateTime.Now,
                    RefundAmount = totalRefund
                };

                await _context.SalesReturns.AddAsync(salesReturn);
                await _context.SaveChangesAsync();

                foreach (var item in processedItems)
                {
                    item.ReturnID = salesReturn.ReturnID;

                    await _context.ReturnItems.AddAsync(item);

                    if (item.ReturnCondition == "Saleable")
                    {
                        var inventory = await _context.Inventories
                            .FirstOrDefaultAsync(i =>
                                i.ProductID == item.ProductID);

                        if (inventory == null)
                        {
                            inventory = new Inventory
                            {
                                ProductID = item.ProductID,
                                Quantity = 0,
                                ReorderLevel = 5
                            };

                            await _context.Inventories.AddAsync(inventory);
                        }

                        inventory.Quantity += item.Quantity;

                        await _context.StockMovements.AddAsync(
                            new StockMovement
                            {
                                ProductID = item.ProductID,
                                UserID = userId,
                                MovementType = "CustomerReturn",
                                Quantity = item.Quantity,
                                MovementDate = DateTime.Now,
                                ReferenceID = salesReturn.ReturnID
                            });
                    }
                    else
                    {
                        await _context.StockMovements.AddAsync(
                            new StockMovement
                            {
                                ProductID = item.ProductID,
                                UserID = userId,
                                MovementType = "DamagedReturn",
                                Quantity = item.Quantity,
                                MovementDate = DateTime.Now,
                                ReferenceID = salesReturn.ReturnID
                            });
                    }
                }

                var refundPayment = new Payment
                {
                    ReturnID = salesReturn.ReturnID,
                    SessionID = cashSession?.SessionID,
                    PaymentMethod = refundMethod + " Refund",
                    Amount = totalRefund,
                    PaymentDate = DateTime.Now
                };

                await _context.Payments.AddAsync(refundPayment);

                await _context.SaveChangesAsync();

                salesReturn.ReturnItems = processedItems;
                salesReturn.Payments.Add(refundPayment);

                await transaction.CommitAsync();

                return salesReturn;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
