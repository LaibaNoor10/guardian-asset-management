namespace Guardian.App.Manager.Interfaces
{
    public interface IEmailService
    {
        void SendPassCodeByEmail(string email, string passCode);
        bool SendInvoiceByEmail(string? customerEmail, string? customerName, string? invoiceNumber, decimal? totalAmount, string? dueDate, string? pdfFilePath); 
    }
}
