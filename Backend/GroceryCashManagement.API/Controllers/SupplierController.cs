using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class SupplierController : ControllerBase
    {
        private readonly ISupplierService _supplierService;

        public SupplierController(ISupplierService supplierService)
        {
            _supplierService = supplierService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllSuppliers()
        {
            var suppliers = await _supplierService.GetAllSuppliersAsync();

            return Ok(suppliers);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetSupplierById(int id)
        {
            var supplier = await _supplierService.GetSupplierByIdAsync(id);

            if (supplier == null)
            {
                return NotFound(new
                {
                    message = "Supplier not found."
                });
            }

            return Ok(supplier);
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost]
        public async Task<IActionResult> AddSupplier(SupplierRequestDto request)
        {
            Supplier supplier = new Supplier
            {
                SupplierName = request.SupplierName.Trim(),
                Phone = request.Phone,
                Address = request.Address
            };

            var addedSupplier = await _supplierService.AddSupplierAsync(supplier);

            return CreatedAtAction(
                nameof(GetSupplierById),
                new { id = addedSupplier.SupplierID },
                addedSupplier
            );
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSupplier(
            int id,
            SupplierRequestDto request)
        {
            Supplier supplier = new Supplier
            {
                SupplierName = request.SupplierName.Trim(),
                Phone = request.Phone,
                Address = request.Address
            };

            var updatedSupplier = await _supplierService.UpdateSupplierAsync(
                id,
                supplier
            );

            if (updatedSupplier == null)
            {
                return NotFound(new
                {
                    message = "Supplier not found."
                });
            }

            return Ok(updatedSupplier);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSupplier(int id)
        {
            var existingSupplier = await _supplierService.GetSupplierByIdAsync(id);

            if (existingSupplier == null)
            {
                return NotFound(new
                {
                    message = "Supplier not found."
                });
            }

            bool isDeleted = await _supplierService.DeleteSupplierAsync(id);

            if (!isDeleted)
            {
                return BadRequest(new
                {
                    message = "Supplier cannot be deleted because purchases are associated with it."
                });
            }

            return Ok(new
            {
                message = "Supplier deleted successfully."
            });
        }
    }
}