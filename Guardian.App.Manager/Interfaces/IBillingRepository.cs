using Guardian.App.Entities.Models;
using Guardian.App.Common.Utilities;

namespace Guardian.App.Manager.Interfaces
{
    public interface IBillingRepository
    {
        Proc_CommonHelperResponse? StartBillingByAssetID(int userID,  int assetID, Proc_BillingModel billingModel);
        Proc_BillingStatsCards? GetBillingStatsCards(int userID);
        List<Proc_GetInvoices?> GetInvoices(int userID);
        List<Proc_GetInvoiceDetail?> GetInvoiceDetails(int userID, int? invoideId);
        Proc_GetBulkInvoicePreview? GetBulkInvoicePreview(int userID, DateTime billingPeriod);
        Proc_BulkInvoiceResponse? GenerateBulkInvoices(int userID, DateTime billingPeriod);
        Proc_GetInvoices? GetInvoiceById(int userID, int? invoideId);
        Proc_CommonHelperResponse? UpdateInvoicePdfPath(int userID,int? invoiceId,string? pdfFilePath);
        Proc_Customers? GetCustomerByAccount(string? account);
        string? GetInvoicePdfFilePathById(int invoiceId);
        bool UpdateInvoiceById(int userID, int? invoiceId);
    }
}
