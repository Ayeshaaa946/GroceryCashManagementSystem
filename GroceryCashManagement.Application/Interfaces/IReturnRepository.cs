
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IReturnRepository
    {
        Task<List<SalesReturn>> GetAllReturnsAsync();

        Task<SalesReturn?> GetReturnByIdAsync(int id);

        Task<SalesReturn> ProcessReturnAsync(
            int saleId,
            int userId,
            string refundMethod,
            List<ReturnItem> items);
    }
}
