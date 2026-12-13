
using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CashManagementController : ControllerBase
    {
        private readonly ICashManagementService _cashService;

        public CashManagementController(
            ICashManagementService cashService)
        {
            _cashService = cashService;
        }

        private int? GetLoggedInUserId()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (int.TryParse(userId, out int id))
                return id;

            return null;
        }

        [HttpGet("current/{userId}")]
        public async Task<IActionResult> GetCurrentSession(int userId)
        {
            var loggedInUserId = GetLoggedInUserId();

            if (loggedInUserId == null)
                return Unauthorized();

            if (userId != loggedInUserId.Value)
                return Forbid();

            var summary =
                await _cashService.GetCurrentSessionAsync(loggedInUserId.Value);

            if (summary == null)
            {
                return NotFound(new
                {
                    message = "No open cash session found."
                });
            }

            return Ok(MapResponse(summary));
        }

        [Authorize(Roles = "Admin,Manager,Cashier")]
        [HttpPost("open")]
        public async Task<IActionResult> OpenSession(
            OpenCashSessionDto request)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
                return Unauthorized();

            try
            {
                var summary = await _cashService.OpenSessionAsync(
                    userId.Value,
                    request.OpeningBalance
                );

                return Ok(MapResponse(summary));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin,Manager,Cashier")]
        [HttpPost("expense")]
        public async Task<IActionResult> AddExpense(
            AddExpenseDto request)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
                return Unauthorized();

            try
            {
                var summary = await _cashService.AddExpenseAsync(
                    request.SessionID,
                    userId.Value,
                    request.Description,
                    request.Amount
                );

                return Ok(MapResponse(summary));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin,Manager,Cashier")]
        [HttpPost("close")]
        public async Task<IActionResult> CloseSession(
            CloseCashSessionDto request)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
                return Unauthorized();

            try
            {
                var summary = await _cashService.CloseSessionAsync(
                    request.SessionID,
                    userId.Value,
                    request.ActualClosingCash
                );

                return Ok(MapResponse(summary));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        private static CashSessionResponseDto MapResponse(
            CashSessionSummary summary)
        {
            return new CashSessionResponseDto
            {
                SessionID = summary.SessionID,
                UserID = summary.UserID,
                OpeningBalance = summary.OpeningBalance,
                CashReceived = summary.CashReceived,
                CashRefunds = summary.CashRefunds,
                TotalExpenses = summary.TotalExpenses,
                ExpectedCash = summary.ExpectedCash,
                ActualClosingCash = summary.ActualClosingCash,
                CashDifference = summary.CashDifference,
                OpenedAt = summary.OpenedAt,
                ClosedAt = summary.ClosedAt
            };
        }
    }
}
