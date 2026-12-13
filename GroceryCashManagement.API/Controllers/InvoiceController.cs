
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
    public class InvoiceController : ControllerBase
    {
        private readonly IInvoiceService _invoiceService;

        public InvoiceController(IInvoiceService invoiceService)
        {
            _invoiceService = invoiceService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllInvoices()
        {
            var invoices = await _invoiceService.GetAllInvoicesAsync();

            var response = invoices.Select(MapInvoice).ToList();

            return Ok(response);
        }

        [HttpGet("{saleId}")]
        public async Task<IActionResult> GetInvoiceBySaleId(int saleId)
        {
            var sale = await _invoiceService.GetInvoiceBySaleIdAsync(saleId);

            if (sale == null)
            {
                return NotFound(new
                {
                    message = "Invoice not found."
                });
            }

            return Ok(MapInvoice(sale));
        }

        private static InvoiceResponseDto MapInvoice(Sale sale)
        {
            var payment = sale.Payments
                .OrderByDescending(p => p.PaymentDate)
                .FirstOrDefault();

            return new InvoiceResponseDto
            {
                InvoiceNumber = $"INV-{sale.SaleID:D6}",
                SaleID = sale.SaleID,
                UserID = sale.UserID,
                InvoiceDate = sale.SaleDate,
                TotalAmount = sale.TotalAmount,
                Status = sale.Status,

                PaymentStatus = payment == null
                    ? "Unpaid"
                    : "Paid",

                PaymentMethod = payment?.PaymentMethod,
                AmountPaid = payment?.Amount ?? 0,

                Items = sale.SaleItems.Select(item =>
                    new InvoiceItemResponseDto
                    {
                        ProductID = item.ProductID,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        Subtotal = item.Subtotal
                    }).ToList()
            };
        }
    }
}
