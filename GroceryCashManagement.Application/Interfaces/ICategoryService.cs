
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface ICategoryService
    {
        Task<List<Category>> GetAllCategoriesAsync();
        Task<Category?> GetCategoryByIdAsync(int id);
        Task<Category> AddCategoryAsync(string categoryName);
        Task<Category?> UpdateCategoryAsync(int id, string categoryName);
        Task<bool> DeleteCategoryAsync(int id);
    }
}
