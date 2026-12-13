
namespace GroceryCashManagement.API.DTOs
{
    public class CashSessionResponseDto
    {
        public int SessionID { get; set; }

        public int UserID { get; set; }

        public decimal OpeningBalance { get; set; }

        public decimal CashReceived { get; set; }

        public decimal CashRefunds { get; set; }

        public decimal TotalExpenses { get; set; }

        public decimal ExpectedCash { get; set; }

        public decimal? ActualClosingCash { get; set; }

        public decimal? CashDifference { get; set; }

        public DateTime? OpenedAt { get; set; }

        public DateTime? ClosedAt { get; set; }
    }
}
