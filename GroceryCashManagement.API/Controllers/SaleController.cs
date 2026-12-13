
using System.Security.Claims;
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
    public class SaleController : ControllerBase
    {
        private readonly ISaleService _salesService;

        public SaleController(ISaleService salesService)
        {
            _salesService = salesService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllSales()
        {
            var sales = await _salesService.GetAllSalesAsync();

            var response = sales.Select(MapSale).ToList();

            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetSaleById(int id)
        {
            var sale = await _salesService.GetSaleByIdAsync(id);

            if (sale == null)
            {
                return NotFound(new
                {
                    message = "Sale not found."
                });
            }

            return Ok(MapSale(sale));
        }

        [HttpPost]
        public async Task<IActionResult> CompleteSale(
            SaleRequestDto request)
        {
            try
            {
                var userIdClaim = User.FindFirst(
                    ClaimTypes.NameIdentifier)?.Value;

                if (!int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Unable to identify the logged-in user."
                    });
                }

                Sale sale = new Sale
                {
                    UserID = userId,
                    SessionID = request.SessionID
                };

                List<SaleItem> items = request.Items.Select(item =>
                    new SaleItem
                    {
                        ProductID = item.ProductID,
                        Quantity = item.Quantity
                    }).ToList();

                var completedSale = await _salesService.CompleteSaleAsync(
                    sale,
                    items);

                return CreatedAtAction(
                    nameof(GetSaleById),
                    new { id = completedSale.SaleID },
                    MapSale(completedSale));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        private static SaleResponseDto MapSale(Sale sale)
        {
            return new SaleResponseDto
            {
                SaleID = sale.SaleID,
                UserID = sale.UserID,
                SessionID = sale.SessionID,
                SaleDate = sale.SaleDate,
                TotalAmount = sale.TotalAmount,
                Status = sale.Status,

                Items = sale.SaleItems.Select(item =>
                    new SaleItemResponseDto
                    {
                        SaleItemID = item.SaleItemID,
                        ProductID = item.ProductID,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        Subtotal = item.Subtotal
                    }).ToList()
            };
        }
    }
}
