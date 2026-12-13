using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Application.Models;
using GroceryCashManagement.Domain.Entities;

namespace GroceryCashManagement.Application.Services
{
    public class CashManagementService : ICashManagementService
    {
        private readonly ICashManagementRepository _repository;

        public CashManagementService(ICashManagementRepository repository)
        {
            _repository = repository;
        }

        public async Task<CashSessionSummary?> GetCurrentSessionAsync(
            int userId)
        {
            var session = await _repository.GetCurrentSessionAsync(userId);

            if (session == null)
                return null;

            return await BuildSummaryAsync(session);
        }

        public async Task<CashSessionSummary> OpenSessionAsync(
            int userId, decimal openingBalance)
        {
            if (openingBalance < 0)
                throw new InvalidOperationException(
                    "Opening balance cannot be negative.");

            bool userExists = await _repository.UserExistsAsync(userId);

            if (!userExists)
                throw new InvalidOperationException(
                    "Cashier does not exist.");

            bool alreadyOpen = await _repository.HasOpenSessionAsync(userId);

            if (alreadyOpen)
                throw new InvalidOperationException(
                    "You already have an open cash session.");

            var session = new CashSession
            {
                UserID = userId,
                OpeningBalance = openingBalance,
                OpenedAt = DateTime.Now
            };

            await _repository.AddCashSessionAsync(session);

            return await BuildSummaryAsync(session);
        }

        public async Task<CashSessionSummary> AddExpenseAsync(
            int sessionId,
            int userId,
            string description,
            decimal amount)
        {
            if (amount <= 0)
                throw new InvalidOperationException(
                    "Expense amount must be greater than zero.");

            if (string.IsNullOrWhiteSpace(description))
                throw new InvalidOperationException(
                    "Expense description is required.");

            var session = await _repository.GetOpenSessionAsync(
                sessionId, userId);

            if (session == null)
                throw new InvalidOperationException(
                    "Open cash session not found.");

            var expense = new Expense
            {
                SessionID = sessionId,
                UserID = userId,
                Description = description.Trim(),
                Amount = amount,
                ExpenseDate = DateTime.Now
            };

            await _repository.AddExpenseAsync(expense);

            return await BuildSummaryAsync(session);
        }

        public async Task<CashSessionSummary> CloseSessionAsync(
            int sessionId,
            int userId,
            decimal actualClosingCash)
        {
            if (actualClosingCash < 0)
                throw new InvalidOperationException(
                    "Closing cash cannot be negative.");

            var session = await _repository.GetOpenSessionAsync(
                sessionId, userId);

            if (session == null)
                throw new InvalidOperationException(
                    "Open cash session not found.");

            var summary = await BuildSummaryAsync(session);

            session.ExpectedCash = summary.ExpectedCash;
            session.ClosingBalance = actualClosingCash;
            session.ClosedAt = DateTime.Now;

            await _repository.SaveChangesAsync();

            return await BuildSummaryAsync(session);
        }

        private async Task<CashSessionSummary> BuildSummaryAsync(
            CashSession session)
        {
            decimal cashReceived =
                await _repository.GetCashReceivedAsync(session.SessionID);

            decimal cashRefunds =
                await _repository.GetCashRefundsAsync(session.SessionID);

            decimal totalExpenses =
                await _repository.GetTotalExpensesAsync(session.SessionID);

            decimal expectedCash =
                session.OpeningBalance +
                cashReceived -
                cashRefunds -
                totalExpenses;

            decimal? difference = session.ClosingBalance.HasValue
                ? session.ClosingBalance.Value - expectedCash
                : null;

            return new CashSessionSummary
            {
                SessionID = session.SessionID,
                UserID = session.UserID,
                OpeningBalance = session.OpeningBalance,
                CashReceived = cashReceived,
                CashRefunds = cashRefunds,
                TotalExpenses = totalExpenses,
                ExpectedCash = expectedCash,
                ActualClosingCash = session.ClosingBalance,
                CashDifference = difference,
                OpenedAt = session.OpenedAt,
                ClosedAt = session.ClosedAt
            };
        }
    }
}