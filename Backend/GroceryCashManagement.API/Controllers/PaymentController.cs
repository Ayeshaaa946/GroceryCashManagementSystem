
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
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllPayments()
        {
            var payments = await _paymentService.GetAllPaymentsAsync();

            return Ok(payments);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPaymentById(int id)
        {
            var payment = await _paymentService.GetPaymentByIdAsync(id);

            if (payment == null)
            {
                return NotFound(new
                {
                    message = "Payment not found."
                });
            }

            return Ok(payment);
        }

        [HttpPost]
        public async Task<IActionResult> AddPayment(
            PaymentRequestDto request)
        {
            try
            {
                // Get the logged-in cashier's ID from the JWT.
                var userIdClaim = User.FindFirst(
                    ClaimTypes.NameIdentifier)?.Value;

                if (!int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Unable to identify the logged-in user."
                    });
                }

                // Validate cash received.
                if (request.PaymentMethod == "Cash")
                {
                    if (!request.AmountReceived.HasValue ||
                        request.AmountReceived.Value < request.Amount)
                    {
                        return BadRequest(new
                        {
                            message = "Cash received must be equal to or greater than the payment amount."
                        });
                    }
                }
                else if (request.AmountReceived.HasValue)
                {
                    return BadRequest(new
                    {
                        message = "Amount received is only applicable to cash payments."
                    });
                }

                Payment payment = new Payment
                {
                    SaleID = request.SaleID,
                    PaymentMethod = request.PaymentMethod,
                    Amount = request.Amount
                };

                var savedPayment =
                    await _paymentService.AddSalePaymentAsync(
                        payment,
                        userId);

                decimal change = request.PaymentMethod == "Cash"
                    ? request.AmountReceived!.Value - savedPayment.Amount
                    : 0;

                PaymentResponseDto response = new PaymentResponseDto
                {
                    PaymentID = savedPayment.PaymentID,
                    SaleID = savedPayment.SaleID!.Value,
                    PaymentMethod = savedPayment.PaymentMethod,
                    Amount = savedPayment.Amount,
                    AmountReceived = request.AmountReceived,
                    Change = change,
                    PaymentDate = savedPayment.PaymentDate
                };

                return CreatedAtAction(
                    nameof(GetPaymentById),
                    new { id = savedPayment.PaymentID },
                    response
                );
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }
    }
}
