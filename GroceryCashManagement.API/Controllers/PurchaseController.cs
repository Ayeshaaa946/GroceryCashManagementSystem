using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class PurchaseController : ControllerBase
    {
        private readonly IPurchaseService _purchaseService;

        public PurchaseController(IPurchaseService purchaseService)
        {
            _purchaseService = purchaseService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllPurchases()
        {
            var purchases = await _purchaseService.GetAllPurchasesAsync();

            var response = purchases.Select(MapPurchase).ToList();

            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPurchaseById(int id)
        {
            var purchase = await _purchaseService.GetPurchaseByIdAsync(id);

            if (purchase == null)
                return NotFound("Purchase not found.");

            return Ok(MapPurchase(purchase));
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost]
        public async Task<IActionResult> AddPurchase(PurchaseRequestDto dto)
        {
            try
            {
                Purchase purchase = new Purchase
                {
                    SupplierID = dto.SupplierID,
                    UserID = dto.UserID
                };

                List<PurchaseItem> purchaseItems = dto.Items.Select(item =>
                    new PurchaseItem
                    {
                        ProductID = item.ProductID,
                        Quantity = item.Quantity,
                        UnitCost = item.UnitCost
                    }).ToList();

                var result = await _purchaseService.AddPurchaseAsync(
                    purchase,
                    purchaseItems
                );

                return CreatedAtAction(
                    nameof(GetPurchaseById),
                    new { id = result.PurchaseID },
                    MapPurchase(result)
                );
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        private static PurchaseResponseDto MapPurchase(Purchase purchase)
        {
            return new PurchaseResponseDto
            {
                PurchaseID = purchase.PurchaseID,
                SupplierID = purchase.SupplierID,
                UserID = purchase.UserID,
                PurchaseDate = purchase.PurchaseDate,
                TotalAmount = purchase.TotalAmount,
                Status = purchase.Status,
                Items = purchase.PurchaseItems.Select(item =>
                    new PurchaseItemResponseDto
                    {
                        PurchaseItemID = item.PurchaseItemID,
                        ProductID = item.ProductID,
                        Quantity = item.Quantity,
                        UnitCost = item.UnitCost,
                        Subtotal = item.Subtotal
                    }).ToList()
            };
        }
    }
}