
using GroceryCashManagement.Application.Interfaces;

namespace GroceryCashManagement.Application.Services
{
    public class SystemStatusService : ISystemStatusService
    {
        public string GetStatus()
        {
            return "Backend is running successfully.";
        }
    }
}
