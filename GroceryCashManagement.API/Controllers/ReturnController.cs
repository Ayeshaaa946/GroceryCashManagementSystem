
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ReturnController : ControllerBase
    {
        private readonly IReturnService _returnService;

        public ReturnController(IReturnService returnService)
        {
            _returnService = returnService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllReturns()
        {
            var returns = await _returnService.GetAllReturnsAsync();

            return Ok(returns.Select(MapToResponse));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetReturnById(int id)
        {
            if (id <= 0)
                return BadRequest(new
                {
                    message = "Invalid return ID."
                });

            var salesReturn =
                await _returnService.GetReturnByIdAsync(id);

            if (salesReturn == null)
                return NotFound(new
                {
                    message = "Return record not found."
                });

            return Ok(MapToResponse(salesReturn));
        }

        [HttpPost]
        public async Task<IActionResult> ProcessReturn(
            [FromBody] ReturnRequestDto request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized(new
                {
                    message = "Valid cashier identity was not found in the token."
                });

            try
            {
                var items = request.Items.Select(i => new ReturnItem
                {
                    SaleItemID = i.SaleItemID,
                    Quantity = i.Quantity,
                    ReturnCondition = i.ReturnCondition
                }).ToList();

                var result = await _returnService.ProcessReturnAsync(
                    request.SaleID,
                    userId,
                    request.RefundMethod,
                    items);

                return CreatedAtAction(
                    nameof(GetReturnById),
                    new { id = result.ReturnID },
                    MapToResponse(result));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        private static ReturnResponseDto MapToResponse(
            SalesReturn salesReturn)
        {
            return new ReturnResponseDto
            {
                ReturnID = salesReturn.ReturnID,
                SaleID = salesReturn.SaleID,
                UserID = salesReturn.UserID,
                ReturnDate = salesReturn.ReturnDate,
                RefundAmount = salesReturn.RefundAmount,

                RefundMethod = salesReturn.Payments
                    .FirstOrDefault()?.PaymentMethod ?? "",

                Items = salesReturn.ReturnItems.Select(item =>
                    new ReturnItemResponseDto
                    {
                        SaleItemID = item.SaleItemID,
                        ProductID = item.ProductID,
                        Quantity = item.Quantity,
                        RefundAmount = item.RefundAmount,
                        ReturnCondition = item.ReturnCondition
                    }).ToList()
            };
        }
    }
}
