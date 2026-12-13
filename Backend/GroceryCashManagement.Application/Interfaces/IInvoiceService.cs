
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IInvoiceService
    {
        Task<List<Sale>> GetAllInvoicesAsync();

        Task<Sale?> GetInvoiceBySaleIdAsync(int saleId);
    }
}
