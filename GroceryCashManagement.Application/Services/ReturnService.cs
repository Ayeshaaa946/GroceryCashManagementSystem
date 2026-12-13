
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class ReturnService : IReturnService
    {
        private readonly IReturnRepository _returnRepository;

        public ReturnService(IReturnRepository returnRepository)
        {
            _returnRepository = returnRepository;
        }

        public async Task<List<SalesReturn>> GetAllReturnsAsync()
        {
            return await _returnRepository.GetAllReturnsAsync();
        }

        public async Task<SalesReturn?> GetReturnByIdAsync(int id)
        {
            return await _returnRepository.GetReturnByIdAsync(id);
        }

        public async Task<SalesReturn> ProcessReturnAsync(
            int saleId,
            int userId,
            string refundMethod,
            List<ReturnItem> items)
        {
            return await _returnRepository.ProcessReturnAsync(
                saleId,
                userId,
                refundMethod,
                items);
        }
    }
}
