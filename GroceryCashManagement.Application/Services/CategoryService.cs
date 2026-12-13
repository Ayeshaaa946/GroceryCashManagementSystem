
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _categoryRepository;

        public CategoryService(ICategoryRepository categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        public async Task<List<Category>> GetAllCategoriesAsync()
        {
            return await _categoryRepository.GetAllCategoriesAsync();
        }

        public async Task<Category?> GetCategoryByIdAsync(int id)
        {
            return await _categoryRepository.GetCategoryByIdAsync(id);
        }

        public async Task<Category> AddCategoryAsync(string categoryName)
        {
            Category category = new Category
            {
                CategoryName = categoryName.Trim()
            };

            return await _categoryRepository.AddCategoryAsync(category);
        }

        public async Task<Category?> UpdateCategoryAsync(int id, string categoryName)
        {
            Category category = new Category
            {
                CategoryName = categoryName.Trim()
            };

            return await _categoryRepository.UpdateCategoryAsync(id, category);
        }

        public async Task<bool> DeleteCategoryAsync(int id)
        {
            return await _categoryRepository.DeleteCategoryAsync(id);
        }
    }
}
