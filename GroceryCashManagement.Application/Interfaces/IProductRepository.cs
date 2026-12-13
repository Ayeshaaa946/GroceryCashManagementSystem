
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IProductRepository
    {
        Task<List<Product>> GetAllProductsAsync();

        Task<Product?> GetProductByIdAsync(int id);

        Task<List<Product>> SearchProductsAsync(string searchTerm);

        Task<Product> AddProductAsync(Product product);

        Task<Product?> UpdateProductAsync(int id, Product product);
    }
}
