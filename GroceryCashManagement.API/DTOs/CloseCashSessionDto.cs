
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class CloseCashSessionDto
    {
        [Range(1, int.MaxValue)]
        public int SessionID { get; set; }

        [Range(1, int.MaxValue)]
        public int UserID { get; set; }

        [Range(typeof(decimal), "0", "999999999")]
        public decimal ActualClosingCash { get; set; }
    }
}
