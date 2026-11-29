namespace Guardian.App.Entities.Models
{
    public class Proc_BillingModel 
    {
        public int ID { get; set; }
        public int AssetID { get; set; }
        public string? AssetNumber { get; set; }
        public string? Account { get; set; }
        public string? Fleet { get; set; }
        public string? Monitored { get; set; }
        public string? Device_State { get; set; }
        public bool IsBilling { get; set; }
        public DateTime BillingStartDate { get; set; }
        public DateTime BillingEndDate { get; set; }
        public  decimal Fee { get; set; }
        public int RentalTermMonths { get; set; }

    }

    public class Proc_BillingStatsCards
    {
        public decimal TotalAmount { get; set; }
        public int TotalInvoices { get; set; }
        public decimal PendingAmount { get; set; }
        public int PendingCount { get; set; }
        public decimal OverdueAmount { get; set; }
        public int OverdueCount { get; set; }
        public decimal PaidAmount { get; set; }
        public int PaidCount { get; set; }
    }

    public class Proc_GetInvoices
    {
        public int InvoiceID { get; set; }
        public string? InvoiceNumber { get; set; }
        public string? Account { get; set; }
        public string? InvoiceDate { get; set; }
        public string? DueDate { get; set; }
        public string? BillingPeriodStart { get; set; }
        public string? BillingPeriodEnd { get; set; }
        public string? Period { get; set; }
        public int Assets { get; set; }
        public decimal? TotalAmount { get; set; }
        public string? Status { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal SubTotal { get; set; }
        public int InvoiceDays { get; set; }
    }
    public class Proc_GetInvoiceDetail
    {
        public string? AssetNumber { get; set; }
        public string? Fleet { get; set; }
        public string? Description { get; set; }
        public int Quantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
    }

    public class Proc_GetBulkInvoicePreview
    {
        public int TotalAccounts { get; set; }
        public int TotalAssets { get; set; }
        public decimal SubTotal { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal TotalAmount { get; set; }
        public bool IsBulkInvoiceGenerated { get; set; }
        public bool HasContracts { get; set; }
    }

    public class Proc_BulkInvoiceResponse
    {
        public bool IsSuccess { get; set; }
        public string? Message { get; set; }
        public List<int> InvoiceIDs { get; set; } = new();
    }

    public class Proc_BulkInvoiceSendRequest
    {
        public List<int> InvoiceIDs { get; set; } = new();
    }

    public class Proc_InvoiceSendEligibility
    {
        public int InvoiceID { get; set; }
        public string? InvoiceNumber { get; set; }
        public string? CustomerName { get; set; }
        public decimal? TotalAmount { get; set; }
        public bool IsEligible { get; set; }
        public string? Message { get; set; }
    }

    public class Proc_InvoiceSendResult
    {
        public int InvoiceID { get; set; }
        public string? InvoiceNumber { get; set; }
        public string? CustomerName { get; set; }
        public bool IsEligible { get; set; }
        public bool IsSuccess { get; set; }
        public bool EmailSent { get; set; }
        public string? Message { get; set; }
    }

    public class Proc_BulkInvoiceRow
    {
        public int InvoiceID { get; set; }
        public bool IsSuccess { get; set; }
        public string? Message { get; set; }
    }

    public class Proc_Customers
    {
        public string? CustomerName {  get; set; }
        public string? CustomerCode {  get; set; }
        public string? Email {  get; set; }
    }
}
