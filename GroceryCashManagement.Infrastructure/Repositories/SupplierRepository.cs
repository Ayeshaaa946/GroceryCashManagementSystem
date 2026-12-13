
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class SupplierRepository : ISupplierRepository
    {
        private readonly GroceryDbContext _context;

        public SupplierRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Supplier>> GetAllSuppliersAsync()
        {
            return await _context.Suppliers
                .OrderBy(s => s.SupplierName)
                .ToListAsync();
        }

        public async Task<Supplier?> GetSupplierByIdAsync(int id)
        {
            return await _context.Suppliers
                .FirstOrDefaultAsync(s => s.SupplierID == id);
        }

        public async Task<Supplier> AddSupplierAsync(Supplier supplier)
        {
            await _context.Suppliers.AddAsync(supplier);
            await _context.SaveChangesAsync();

            return supplier;
        }

        public async Task<Supplier?> UpdateSupplierAsync(int id, Supplier supplier)
        {
            var existingSupplier = await _context.Suppliers
                .FirstOrDefaultAsync(s => s.SupplierID == id);

            if (existingSupplier == null)
                return null;

            existingSupplier.SupplierName = supplier.SupplierName;
            existingSupplier.Phone = supplier.Phone;
            existingSupplier.Address = supplier.Address;

            await _context.SaveChangesAsync();

            return existingSupplier;
        }

        public async Task<bool> DeleteSupplierAsync(int id)
        {
            var supplier = await _context.Suppliers
                .FirstOrDefaultAsync(s => s.SupplierID == id);

            if (supplier == null)
                return false;

            bool hasPurchases = await _context.Purchases
                .AnyAsync(p => p.SupplierID == id);

            if (hasPurchases)
                return false;

            _context.Suppliers.Remove(supplier);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
