
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class InvoiceRepository : IInvoiceRepository
    {
        private readonly GroceryDbContext _context;

        public InvoiceRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Sale>> GetAllInvoicesAsync()
        {
            return await _context.Sales
                .Where(s => s.Status == "Completed")
                .Include(s => s.SaleItems)
                .Include(s => s.Payments)
                .OrderByDescending(s => s.SaleDate)
                .ToListAsync();
        }

        public async Task<Sale?> GetInvoiceBySaleIdAsync(int saleId)
        {
            return await _context.Sales
                .Where(s => s.SaleID == saleId &&
                            s.Status == "Completed")
                .Include(s => s.SaleItems)
                .Include(s => s.Payments)
                .FirstOrDefaultAsync();
        }
    }
}
