using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly IProductService _productService;
        private readonly ICategoryService _categoryService;

        public ProductController(
            IProductService productService,
            ICategoryService categoryService)
        {
            _productService = productService;
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _productService.GetAllProductsAsync();
            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);

            if (product == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            return Ok(product);
        }

        [HttpGet("search")]
        public async Task<IActionResult> SearchProducts(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return BadRequest(new
                {
                    message = "Please enter a product name or barcode to search."
                });
            }

            var products = await _productService.SearchProductsAsync(searchTerm);
            return Ok(products);
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost]
        public async Task<IActionResult> AddProduct(ProductRequestDto request)
        {
            var category = await _categoryService.GetCategoryByIdAsync(request.CategoryID);

            if (category == null)
            {
                return BadRequest(new
                {
                    message = "The selected category does not exist."
                });
            }

            Product product = new Product
            {
                ProductName = request.ProductName.Trim(),
                CategoryID = request.CategoryID,
                Barcode = request.Barcode,
                PurchasePrice = request.PurchasePrice,
                SellingPrice = request.SellingPrice,
                Unit = request.Unit.Trim()
            };

            var addedProduct = await _productService.AddProductAsync(product);

            return CreatedAtAction(
                nameof(GetProductById),
                new { id = addedProduct.ProductID },
                addedProduct
            );
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, ProductRequestDto request)
        {
            var category = await _categoryService.GetCategoryByIdAsync(request.CategoryID);

            if (category == null)
            {
                return BadRequest(new
                {
                    message = "The selected category does not exist."
                });
            }

            Product product = new Product
            {
                ProductName = request.ProductName.Trim(),
                CategoryID = request.CategoryID,
                Barcode = request.Barcode,
                PurchasePrice = request.PurchasePrice,
                SellingPrice = request.SellingPrice,
                Unit = request.Unit.Trim()
            };

            var updatedProduct = await _productService.UpdateProductAsync(id, product);

            if (updatedProduct == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            return Ok(updatedProduct);
        }
    }
}