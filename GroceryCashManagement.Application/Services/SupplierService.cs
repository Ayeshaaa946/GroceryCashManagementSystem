
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class SupplierService : ISupplierService
    {
        private readonly ISupplierRepository _supplierRepository;

        public SupplierService(ISupplierRepository supplierRepository)
        {
            _supplierRepository = supplierRepository;
        }

        public async Task<List<Supplier>> GetAllSuppliersAsync()
        {
            return await _supplierRepository.GetAllSuppliersAsync();
        }

        public async Task<Supplier?> GetSupplierByIdAsync(int id)
        {
            return await _supplierRepository.GetSupplierByIdAsync(id);
        }

        public async Task<Supplier> AddSupplierAsync(Supplier supplier)
        {
            supplier.SupplierName = supplier.SupplierName.Trim();

            return await _supplierRepository.AddSupplierAsync(supplier);
        }

        public async Task<Supplier?> UpdateSupplierAsync(int id, Supplier supplier)
        {
            supplier.SupplierName = supplier.SupplierName.Trim();

            return await _supplierRepository.UpdateSupplierAsync(id, supplier);
        }

        public async Task<bool> DeleteSupplierAsync(int id)
        {
            return await _supplierRepository.DeleteSupplierAsync(id);
        }
    }
}
