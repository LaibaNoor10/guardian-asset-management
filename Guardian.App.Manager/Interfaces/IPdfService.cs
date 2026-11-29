namespace Guardian.App.Manager.Interfaces
{
    public interface IPdfService
    {
        Task<string?> GenerateInvoicePdf(int userId, int? invoiceId);
    }
}
