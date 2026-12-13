using GroceryCashManagement.Application.Models;

namespace GroceryCashManagement.Application.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardSummary> GetDashboardSummaryAsync();
    }
}