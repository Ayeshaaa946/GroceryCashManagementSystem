
using GroceryCashManagement.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GroceryCashManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SystemController : ControllerBase
    {
        private readonly ISystemStatusService _systemStatusService;

        public SystemController(ISystemStatusService systemStatusService)
        {
            _systemStatusService = systemStatusService;
        }

        [HttpGet("status")]
        public IActionResult GetStatus()
        {
            string message = _systemStatusService.GetStatus();

            return Ok(new
            {
                status = "Success",
                message = message
            });
        }
    }
}
