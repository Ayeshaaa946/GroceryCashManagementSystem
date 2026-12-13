
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.Infrastructure.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly GroceryDbContext _context;

        public ProductRepository(GroceryDbContext context)
        {
            _context = context;
        }

        public async Task<List<Product>> GetAllProductsAsync()
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Inventory)
                .OrderBy(p => p.ProductName)
                .ToListAsync();
        }

        public async Task<Product?> GetProductByIdAsync(int id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Inventory)
                .FirstOrDefaultAsync(p => p.ProductID == id);
        }

        public async Task<List<Product>> SearchProductsAsync(string searchTerm)
        {
            searchTerm = searchTerm.Trim();

            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Inventory)
                .Where(p =>
                    p.ProductName.Contains(searchTerm) ||
                    (p.Barcode != null && p.Barcode.Contains(searchTerm)))
                .OrderBy(p => p.ProductName)
                .ToListAsync();
        }

        public async Task<Product> AddProductAsync(Product product)
        {
            await _context.Products.AddAsync(product);
            await _context.SaveChangesAsync();

            return product;
        }

        public async Task<Product?> UpdateProductAsync(int id, Product product)
        {
            Product? existingProduct = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductID == id);

            if (existingProduct == null)
                return null;

            existingProduct.ProductName = product.ProductName;
            existingProduct.CategoryID = product.CategoryID;
            existingProduct.Barcode = product.Barcode;
            existingProduct.PurchasePrice = product.PurchasePrice;
            existingProduct.SellingPrice = product.SellingPrice;
            existingProduct.Unit = product.Unit;

            await _context.SaveChangesAsync();

            return existingProduct;
        }
    }
}
