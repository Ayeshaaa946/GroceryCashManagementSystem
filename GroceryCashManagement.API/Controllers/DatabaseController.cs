
using GroceryCashManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DatabaseController : ControllerBase
    {
        private readonly GroceryDbContext _context;

        public DatabaseController(GroceryDbContext context)
        {
            _context = context;
        }

        [HttpGet("connection")]
        public async Task<IActionResult> CheckConnection()
        {
            bool isConnected = await _context.Database.CanConnectAsync();

            if (isConnected)
            {
                return Ok(new
                {
                    status = "Success",
                    message = "Database connected successfully."
                });
            }

            return StatusCode(500, new
            {
                status = "Failed",
                message = "Unable to connect to the database."
            });
        }
    }
}
