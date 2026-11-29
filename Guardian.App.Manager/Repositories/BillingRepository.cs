using Guardian.App.Database.Data;
using Guardian.App.Entities.Models;
using Guardian.App.Manager.Interfaces;
using Guardian.App.Common.Utilities;
using System.Text.Json;

namespace Guardian.App.Manager.Repositories
{
    public class BillingRepository : BaseRepository, IBillingRepository
    {
        public BillingRepository(DapperContext context) : base(context)
        {

        }

     
        public Proc_CommonHelperResponse? StartBillingByAssetID(int userID, int assetID, Proc_BillingModel billingModel)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_StartBillingByAssetID", new
            {
                UserID = userID,
                AssetID = assetID,
                RentalContractJSON = JsonSerializer.Serialize(billingModel)
            });
        }
        
        public Proc_BillingStatsCards? GetBillingStatsCards(int userID)
        {
            return QueryFirstOrDefault<Proc_BillingStatsCards>("Proc_GetBillingStatsCards", new
            {
                UserID = userID
            });
        }

        public List<Proc_GetInvoices?> GetInvoices(int userID)
        {
            return Query<Proc_GetInvoices?>("Proc_GetInvoices", new
            {
                UserID = userID
            }).ToList();
        }
        public List<Proc_GetInvoiceDetail?> GetInvoiceDetails(int userID, int? invoideId)
        {
            return Query<Proc_GetInvoiceDetail?>("Proc_GetInvoiceDetail", new
            {
                UserID = userID,
                InvoiceID= invoideId
            }).ToList();
        }
        public Proc_GetBulkInvoicePreview? GetBulkInvoicePreview(int userID, DateTime billingPeriod)
        {
            return QueryFirstOrDefault<Proc_GetBulkInvoicePreview>("Proc_GetBulkInvoicePreview", new
            {
                UserID = userID,
                BillingPeriod = billingPeriod
            });
        }
        public Proc_BulkInvoiceResponse? GenerateBulkInvoices(int userID, DateTime billingPeriod)
        {

            var rows = Query<Proc_BulkInvoiceRow>("Proc_GenerateBulkInvoices",new
            {
                UserID = userID,
                BillingPeriod = billingPeriod
            }).ToList();

            if (!rows.Any())
            {
                return new Proc_BulkInvoiceResponse
                {
                    IsSuccess = false,
                    Message = "No invoice result was returned."
                };
            }

            var firstRow = rows.First();
            return new Proc_BulkInvoiceResponse
            {
                IsSuccess = firstRow.IsSuccess,
                Message = firstRow.Message,
                InvoiceIDs = rows.Where(x => x.InvoiceID > 0)
                                 .Select(x => x.InvoiceID)
                                 .ToList()
            };
        }
        public Proc_GetInvoices? GetInvoiceById(int userID,int? invoiceId)
        {
            return QueryFirstOrDefault<Proc_GetInvoices?>("Proc_GetInvoiceByID", new
            {
                UserID = userID,
                InvoiceID= invoiceId
            });
        }

        public Proc_CommonHelperResponse? UpdateInvoicePdfPath(int userID,int? invoiceId, string? pdfFilePath)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_UpdateInvoicePdfFilePath", new
            {
                UserID = userID,
                InvoiceID = invoiceId,
                PdfFilePath = pdfFilePath
            });
        }

        public Proc_Customers? GetCustomerByAccount(string? account)
        {
            return QueryFirstOrDefault<Proc_Customers?>("Proc_GetCustomerByAccount", new 
            {
                Account = account
            });
        }

        public string? GetInvoicePdfFilePathById(int invoiceId)
        {
            return ExecuteScalar<string?>("Proc_GetInvoicePdfFilePathById", new 
            {
                InvoiceID = invoiceId
            });
        }

        public bool UpdateInvoiceById(int userID, int? invoiceId)
        {
            return ExecuteScalar<bool>("Proc_UpdateInvoiceById", new
            {
                UserID = userID,
                InvoiceID = invoiceId
            });
        }
    }
}
