using System.Security.Claims;
using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _inventoryService;

        public InventoryController(IInventoryService inventoryService)
        {
            _inventoryService = inventoryService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllInventory()
        {
            var inventory = await _inventoryService.GetAllInventoryAsync();

            return Ok(inventory);
        }

        [HttpGet("{productId}")]
        public async Task<IActionResult> GetInventoryByProductId(int productId)
        {
            var inventory =
                await _inventoryService.GetInventoryByProductIdAsync(productId);

            if (inventory == null)
                return NotFound("Inventory record not found.");

            return Ok(inventory);
        }

        [HttpGet("low-stock")]
        public async Task<IActionResult> GetLowStockProducts()
        {
            var inventory =
                await _inventoryService.GetLowStockProductsAsync();

            return Ok(inventory);
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost("adjust-stock")]
        public async Task<IActionResult> AdjustStock(
            [FromBody] StockAdjustmentRequestDto request)
        {
            if (!int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out int userId))
            {
                return Unauthorized(
                    "Invalid user information in token.");
            }

            try
            {
                var inventory =
                    await _inventoryService.AdjustStockAsync(
                        request.ProductID,
                        userId,
                        request.Quantity,
                        request.AdjustmentType);

                return Ok(new
                {
                    Message = "Stock adjusted successfully.",
                    inventory.ProductID,
                    inventory.Quantity,
                    request.AdjustmentType
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    Message = ex.Message
                });
            }
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost("record-damaged-stock")]
        public async Task<IActionResult> RecordDamagedStock(
            [FromBody] DamagedStockRequestDto request)
        {
            if (!int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out int userId))
            {
                return Unauthorized(
                    "Invalid user information in token.");
            }

            try
            {
                var inventory =
                    await _inventoryService.RecordDamagedStockAsync(
                        request.ProductID,
                        userId,
                        request.Quantity);

                return Ok(new
                {
                    Message = "Damaged stock recorded successfully.",
                    inventory.ProductID,
                    DamagedQuantity = request.Quantity,
                    RemainingStock = inventory.Quantity
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    Message = ex.Message
                });
            }
        }

        [HttpGet("stock-movements")]
        public async Task<IActionResult> GetStockMovements()
        {
            var movements =
                await _inventoryService.GetStockMovementsAsync();

            var response = movements.Select(sm =>
                new StockMovementResponseDto
                {
                    MovementID = sm.MovementID,
                    ProductID = sm.ProductID,
                    ProductName = sm.Product.ProductName,
                    UserID = sm.UserID,
                    MovementType = sm.MovementType,
                    Quantity = sm.Quantity,
                    MovementDate = sm.MovementDate,
                    ReferenceID = sm.ReferenceID
                }).ToList();

            return Ok(response);
        }
    }
}