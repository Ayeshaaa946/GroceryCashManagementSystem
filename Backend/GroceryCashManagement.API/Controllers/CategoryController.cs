using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoryController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllCategories()
        {
            var categories = await _categoryService.GetAllCategoriesAsync();

            return Ok(categories);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategoryById(int id)
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);

            if (category == null)
            {
                return NotFound(new
                {
                    message = "Category not found."
                });
            }

            return Ok(category);
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost]
        public async Task<IActionResult> AddCategory(CategoryRequestDto request)
        {
            var category = await _categoryService.AddCategoryAsync(
                request.CategoryName
            );

            return CreatedAtAction(
                nameof(GetCategoryById),
                new { id = category.CategoryID },
                category
            );
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(
            int id,
            CategoryRequestDto request)
        {
            var category = await _categoryService.UpdateCategoryAsync(
                id,
                request.CategoryName
            );

            if (category == null)
            {
                return NotFound(new
                {
                    message = "Category not found."
                });
            }

            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            bool isDeleted = await _categoryService.DeleteCategoryAsync(id);

            if (!isDeleted)
            {
                return BadRequest(new
                {
                    message = "Category not found or cannot be deleted because products are associated with it."
                });
            }

            return Ok(new
            {
                message = "Category deleted successfully."
            });
        }
    }
}