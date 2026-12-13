
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class SaleService : ISaleService
    {
        private readonly ISaleRepository _saleRepository;

        public SaleService(ISaleRepository saleRepository)
        {
            _saleRepository = saleRepository;
        }

        public async Task<List<Sale>> GetAllSalesAsync()
        {
            return await _saleRepository.GetAllSalesAsync();
        }

        public async Task<Sale?> GetSaleByIdAsync(int id)
        {
            return await _saleRepository.GetSaleByIdAsync(id);
        }

        public async Task<Sale> CompleteSaleAsync(
            Sale sale,
            List<SaleItem> saleItems)
        {
            return await _saleRepository.CompleteSaleAsync(
                sale,
                saleItems);
        }
    }
}
