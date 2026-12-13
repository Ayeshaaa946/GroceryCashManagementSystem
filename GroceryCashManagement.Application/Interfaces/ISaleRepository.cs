
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface ISaleRepository
    {
        Task<List<Sale>> GetAllSalesAsync();

        Task<Sale?> GetSaleByIdAsync(int id);

        Task<Sale> CompleteSaleAsync(
            Sale sale,
            List<SaleItem> saleItems);
    }
}
