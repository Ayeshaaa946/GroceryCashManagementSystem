
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class PaymentRepository : IPaymentRepository
    {
        private readonly GroceryDbContext _context;

        public PaymentRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Payment>> GetAllPaymentsAsync()
        {
            return await _context.Payments
                .OrderByDescending(p => p.PaymentDate)
                .ToListAsync();
        }

        public async Task<Payment?> GetPaymentByIdAsync(int id)
        {
            return await _context.Payments
                .FirstOrDefaultAsync(p => p.PaymentID == id);
        }

        public async Task<Payment> AddSalePaymentAsync(
            Payment payment,
            int userId)
        {
            if (!payment.SaleID.HasValue)
                throw new InvalidOperationException(
                    "A sale ID is required.");

            if (payment.Amount <= 0)
                throw new InvalidOperationException(
                    "Payment amount must be greater than zero.");

            if (payment.PaymentMethod != "Cash" &&
                payment.PaymentMethod != "Card")
                throw new InvalidOperationException(
                    "Payment method must be Cash or Card.");

            // Find the sale belonging to the logged-in cashier.
            var sale = await _context.Sales
                .FirstOrDefaultAsync(s =>
                    s.SaleID == payment.SaleID.Value &&
                    s.UserID == userId);

            if (sale == null)
                throw new InvalidOperationException(
                    "Sale does not exist or does not belong to this cashier.");

            if (sale.Status != "Completed")
                throw new InvalidOperationException(
                    "Payment can only be recorded for a completed sale.");

            // A payment must belong to the sale's cash session.
            if (!sale.SessionID.HasValue)
                throw new InvalidOperationException(
                    "This sale is not linked to a cash session.");

            var session = await _context.CashSessions
                .FirstOrDefaultAsync(s =>
                    s.SessionID == sale.SessionID.Value &&
                    s.UserID == userId &&
                    s.ClosedAt == null);

            if (session == null)
                throw new InvalidOperationException(
                    "The sale's cash session is closed or does not belong to this cashier.");

            // Prevent duplicate payments.
            bool paymentAlreadyExists = await _context.Payments
                .AnyAsync(p => p.SaleID == sale.SaleID);

            if (paymentAlreadyExists)
                throw new InvalidOperationException(
                    "Payment has already been recorded for this sale.");

            // The payment must equal the complete sale amount.
            if (payment.Amount != sale.TotalAmount)
                throw new InvalidOperationException(
                    "Payment amount must equal the sale total.");

            // Use the session stored against the original sale.
            payment.SessionID = sale.SessionID;
            payment.PaymentDate = DateTime.Now;

            await _context.Payments.AddAsync(payment);
            await _context.SaveChangesAsync();

            return payment;
        }
    }
}
