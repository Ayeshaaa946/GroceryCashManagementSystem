
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IInvoiceRepository
    {
        Task<List<Sale>> GetAllInvoicesAsync();

        Task<Sale?> GetInvoiceBySaleIdAsync(int saleId);
    }
}
