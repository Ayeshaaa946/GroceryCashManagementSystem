
using System.ComponentModel.DataAnnotations;

namespace GroceryCashManagement.API.DTOs
{
    public class OpenCashSessionDto
    {
        [Range(1, int.MaxValue)]
        public int UserID { get; set; }

        [Range(typeof(decimal), "0", "999999999")]
        public decimal OpeningBalance { get; set; }
    }
}
