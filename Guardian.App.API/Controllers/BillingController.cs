using Microsoft.AspNetCore.Mvc;
using Guardian.App.Manager.Interfaces;
using Guardian.App.Entities.Models;
using Microsoft.AspNetCore.Authorization;
using System.Text.Json;
using System.Net.Mail;
using System.IO.Compression;

namespace Guardian.App.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class BillingController : ControllerBase
    {
        private readonly IBillingRepository _billingRepository;
        private readonly IAuthRepository _authRepository;
        private readonly ISecurityRepository _securityRepository;
        private readonly IPdfService _pdfService;
        private readonly IEmailService _emailService;
        private readonly IWebHostEnvironment _environment;
        private int UserId
        {
            get
            {
                return Convert.ToInt32(User.FindFirst("UserID")?.Value);
            }
        }

        public BillingController(IBillingRepository repository, IAuthRepository authRepository, ISecurityRepository securityRepository, IPdfService pdfService, IEmailService emailService, IWebHostEnvironment environment)
        {
            _billingRepository = repository;
            _authRepository = authRepository;
            _securityRepository = securityRepository;
            _pdfService = pdfService;
            _emailService = emailService;
            _environment = environment;
        }


        [HttpPost]
        public IActionResult StartBillingByAssetID(int assetId, [FromBody] Proc_BillingModel billingModel)
        {
            var result = _billingRepository.StartBillingByAssetID(UserId, assetId, billingModel);

            if (result?.IsSuccess == true)
            {
                _securityRepository.AddAuditLog(UserId, "Billing Started", "AssetRentalContract", assetId,
                    $"{billingModel?.AssetNumber} . {billingModel?.Account} . RentalMonths: {billingModel?.RentalTermMonths} . Fee: {billingModel?.Fee}",
                    null, JsonSerializer.Serialize(billingModel));
                return Ok(result.Message);
            }

            else
            {
                _securityRepository.AddAuditLog(UserId, "Billing Start Failed", "AssetRentalContract", assetId, "Failed",null, JsonSerializer.Serialize(result));
                return BadRequest(new
                {
                    message = result?.Message
                });
            }
        }

        [HttpGet]
        public IActionResult GetBillingStatsCards()
        {
            Proc_BillingStatsCards? result = _billingRepository.GetBillingStatsCards(UserId);
            return Ok(result);
        }

        [HttpGet]
        public IActionResult GetInvoices(string? account = null,string? status = null,DateTime? fromDate = null,DateTime? toDate = null)
        {
            var invoices = _billingRepository.GetInvoices(UserId)
                .Where(invoice =>
                    invoice != null &&
                    (string.IsNullOrWhiteSpace(account) || string.Equals(invoice.Account, account, StringComparison.OrdinalIgnoreCase)) &&
                    (string.IsNullOrWhiteSpace(status) || string.Equals(invoice.Status, status, StringComparison.OrdinalIgnoreCase)) &&
                    IsWithinBillingPeriod(invoice, fromDate, toDate))
                .ToList();
            return Ok(new
            {
                invoices
            });
        }

        private static bool IsWithinBillingPeriod(Proc_GetInvoices? invoice,DateTime? fromDate,DateTime? toDate)
        {
            if (invoice == null)
            {
                return false;
            }

            var dateValue = invoice.BillingPeriodStart ?? invoice.InvoiceDate;
            if (!DateTime.TryParse(dateValue, out var billingDate))
            {
                return !fromDate.HasValue && !toDate.HasValue;
            }

            return (!fromDate.HasValue || billingDate.Date >= fromDate.Value.Date) &&
                   (!toDate.HasValue || billingDate.Date <= toDate.Value.Date);
        }

        [HttpGet]
        public IActionResult GetInvoiceDetails(int invoiceId)
        {
            var invoiceDetails = _billingRepository.GetInvoiceDetails(UserId, invoiceId);
            return Ok(new
            {
                invoiceDetails
            });
        }

        [HttpGet]
        public IActionResult DownloadInvoicePdf(int invoiceId)
        {
            var invoice = _billingRepository.GetInvoiceById(UserId, invoiceId);

            if (invoice == null)
            {
                return NotFound(new
                {
                    message = "Invoice not found."
                });
            }

            var pdfPath = _billingRepository.GetInvoicePdfFilePathById(invoiceId);

            if (string.IsNullOrWhiteSpace(pdfPath))
            {
                return NotFound(new
                {
                    message = "Invoice PDF path is not available."
                });
            }

            // Resolve the stored relative path to an absolute path.
            var absolutePath = Path.IsPathRooted(pdfPath)
                ? pdfPath
                : Path.Combine(_environment.ContentRootPath, pdfPath);

            if (!System.IO.File.Exists(absolutePath))
            {
                return NotFound(new
                {
                    message = "Invoice PDF file not found.",
                    path = absolutePath
                });
            }

            return PhysicalFile(absolutePath,"application/pdf", Path.GetFileName(absolutePath)
            );
        }

        [HttpGet]
        public IActionResult GetBulkInvoicePreview(DateTime billingPeriod)
        {
            var invoicePreview = _billingRepository.GetBulkInvoicePreview(UserId, billingPeriod);
            return Ok(new
            {
                invoicePreview
            });
        }

        [HttpPost]
        public async Task<IActionResult> GenerateBulkInvoices(DateTime billingPeriod)
        {
            var result = _billingRepository.GenerateBulkInvoices(UserId, billingPeriod);
            if (result?.IsSuccess == true)
            {
                foreach (var invoiceId in result.InvoiceIDs)
                {
                    var pdfPath = await _pdfService.GenerateInvoicePdf(UserId, invoiceId);
                    _billingRepository.UpdateInvoicePdfPath(UserId,invoiceId, pdfPath);
                }
                _securityRepository.AddAuditLog(UserId, "Bulk Invoices Generate", "Invoices,InvoiceDetail", null, billingPeriod.ToString("MMMM yyyy"), null, JsonSerializer.Serialize(result));
                return Ok(result);
            }

            else
            {
                _securityRepository.AddAuditLog(UserId, "Bulk Invoices Generate Failed", "Invoices,InvoiceDetail", null, "Failed",null, JsonSerializer.Serialize(result));
                return BadRequest(new
                {
                    message = result?.Message
                });
            }
        }

        [HttpPost]
        public IActionResult SendInvoiceByCustomerEmail(int invoiceId)
        {
            var result = SendInvoice(invoiceId);
            if (result.IsSuccess)
            {
                _securityRepository.AddAuditLog(UserId, "Invoice Sent", "Invoice", invoiceId, $"{result.InvoiceNumber} . {result.CustomerName}", null, JsonSerializer.Serialize(result));
                return Ok(new
                {
                    result?.IsSuccess,
                    result.Message
                });
            }
            _securityRepository.AddAuditLog(UserId, "Invoice Sent Failed", "Invoice", invoiceId,"Failed", null, JsonSerializer.Serialize(result));
            return BadRequest(new
            {

                result.IsSuccess,
                result.EmailSent,
                result.Message
            });
        }

        [HttpPost]
        public IActionResult PreviewBulkInvoiceSend([FromBody] Proc_BulkInvoiceSendRequest request)
        {
            if (request?.InvoiceIDs == null ||
                request.InvoiceIDs.Count == 0 ||
                request.InvoiceIDs.Any(id => id <= 0))
            {
                return BadRequest(new { message = "Select at least one valid invoice." });
            }

            var eligibility = request.InvoiceIDs.Distinct()
                .Select(CheckInvoiceSendEligibility)
                .ToList();

            return Ok(new
            {
                totalInvoices = eligibility.Count,
                eligibleCount = eligibility.Count(item => item.IsEligible),
                ineligibleCount = eligibility.Count(item => !item.IsEligible),
                totalAmount = eligibility.Where(item => item.IsEligible).Sum(item => item.TotalAmount ?? 0),
                invoices = eligibility
            });
        }

        [HttpPost]
        public IActionResult SendSelectedInvoices([FromBody] Proc_BulkInvoiceSendRequest request)
        {
            if (request?.InvoiceIDs == null || request.InvoiceIDs.Count == 0 || request.InvoiceIDs.Any(id => id <= 0))
            {
                return BadRequest(new { message = "Select at least one valid invoice." });
            }

            var results = request.InvoiceIDs.Distinct().Select(SendInvoice).ToList();
            foreach (var result in results.Where(item => item.EmailSent))
            {
                _securityRepository.AddAuditLog(UserId, "Invoice Sent", "Invoice", result.InvoiceID,$"{result.InvoiceNumber} . {result.CustomerName}" ,null, JsonSerializer.Serialize(result));
            }

            return Ok(new
            {
                totalInvoices = results.Count,
                successCount = results.Count(item => item.IsSuccess),
                failureCount = results.Count(item => !item.IsSuccess),
                results
            });
        }

        [HttpPost]
        public IActionResult DownloadSelectedInvoices([FromBody] Proc_BulkInvoiceSendRequest request)
        {
            if (request?.InvoiceIDs == null || request.InvoiceIDs.Count == 0 || request.InvoiceIDs.Any(id => id <= 0))
            {
                return BadRequest(new { message = "Select at least one valid invoice." });
            }

            using var archiveStream = new MemoryStream();
            using (var archive = new ZipArchive(archiveStream, ZipArchiveMode.Create, leaveOpen: true))
            {
                foreach (var invoiceId in request.InvoiceIDs.Distinct())
                {
                    var invoice = _billingRepository.GetInvoiceById(UserId, invoiceId);
                    if (invoice == null)
                    {
                        return NotFound(new { message = $"Invoice {invoiceId} was not found." });
                    }

                    var pdfPath = GetAbsoluteInvoicePdfPath(invoiceId);
                    if (string.IsNullOrWhiteSpace(pdfPath) || !System.IO.File.Exists(pdfPath))
                    {
                        return NotFound(new { message = $"The PDF for invoice {invoice.InvoiceNumber} is not available." });
                    }

                    var invoiceFileName = string.Concat(
                        (invoice.InvoiceNumber ?? $"invoice-{invoiceId}")
                        .Select(character => char.IsLetterOrDigit(character) || character is '-' or '_' or '.'
                                ? character
                                : '_')).Trim('.');

                    if (string.IsNullOrWhiteSpace(invoiceFileName))
                    {
                        invoiceFileName = $"invoice-{invoiceId}";
                    }

                    var entry = archive.CreateEntry($"{invoiceFileName}.pdf", CompressionLevel.Fastest);
                    using var entryStream = entry.Open();
                    using var pdfStream = System.IO.File.OpenRead(pdfPath);
                    pdfStream.CopyTo(entryStream);
                }
            }

            return File(archiveStream.ToArray(), "application/zip", "selected-invoices.zip");
        }


        #region SEND INOICE PRIVATE METHODS
        private Proc_InvoiceSendEligibility CheckInvoiceSendEligibility(int invoiceId)
        {
            var details = GetInvoiceSendDetails(invoiceId);
            return new Proc_InvoiceSendEligibility
            {
                InvoiceID = invoiceId,
                InvoiceNumber = details.Invoice?.InvoiceNumber,
                CustomerName = details.Customer?.CustomerName,
                TotalAmount = details.Invoice?.TotalAmount,
                IsEligible = details.Error == null,
                Message = details.Error
            };
        }

        private Proc_InvoiceSendResult SendInvoice(int invoiceId)
        {
            var details = GetInvoiceSendDetails(invoiceId);
            if (details.Error != null || details.Invoice == null || details.Customer == null || details.PdfPath == null)
            {
                return new Proc_InvoiceSendResult
                {
                    InvoiceID = invoiceId,
                    InvoiceNumber = details.Invoice?.InvoiceNumber,
                    CustomerName = details.Customer?.CustomerName,
                    IsEligible = false,
                    Message = details.Error ?? "The invoice is not eligible to send."
                };
            }

            var invoice = details.Invoice;
            var customer = details.Customer;
            if(!_emailService.SendInvoiceByEmail(customer.Email, customer.CustomerName, invoice.InvoiceNumber, invoice.TotalAmount, invoice.DueDate, details.PdfPath))
            {
                return new Proc_InvoiceSendResult
                {
                    InvoiceID = invoiceId,
                    InvoiceNumber = invoice.InvoiceNumber,
                    CustomerName = customer.CustomerName,
                    IsEligible = true,
                    Message = "The invoice email could not be sent."
                };
            }

            if (!_billingRepository.UpdateInvoiceById(UserId, invoiceId))
            {
                return new Proc_InvoiceSendResult
                {
                    InvoiceID = invoiceId,
                    InvoiceNumber = invoice.InvoiceNumber,
                    CustomerName = customer.CustomerName,
                    IsEligible = true,
                    EmailSent = true,
                    Message = "The email was sent, but the invoice status could not be updated."
                };
            }

            return new Proc_InvoiceSendResult
            {
                InvoiceID = invoiceId,
                InvoiceNumber = invoice.InvoiceNumber,
                CustomerName = customer.CustomerName,
                IsEligible = true,
                IsSuccess = true,
                EmailSent = true,
                Message = "Invoice sent successfully."
            };
        }

        private (Proc_GetInvoices? Invoice, Proc_Customers? Customer, string? PdfPath, string? Error) GetInvoiceSendDetails(int invoiceId)
        {
            var invoice = _billingRepository.GetInvoiceById(UserId, invoiceId);
            if (invoice == null)
            {
                return (null, null, null, "Invoice not found.");
            }

            var customer = _billingRepository.GetCustomerByAccount(invoice.Account);
            if (!string.Equals(invoice.Status, "Generated", StringComparison.OrdinalIgnoreCase))
            {
                var statusReason = invoice.Status?.ToLowerInvariant() switch
                {
                    "sent" => "Already sent.",
                    "paid" => "Already paid.",
                    "pending" => "Payment is pending; only generated invoices can be sent.",
                    "overdue" => "This invoice is overdue; only generated invoices can be sent.",
                    _ => $"Invoice status is {invoice.Status ?? "unknown"}; only generated invoices can be sent."
                };
                return (invoice, customer, null, statusReason);
            }

            if (customer == null)
            {
                return (invoice, null, null, "Customer record unavailable.");
            }

            if (string.IsNullOrWhiteSpace(customer.Email))
            {
                return (invoice, customer, null, "Customer email missing.");
            }

            if (!MailAddress.TryCreate(customer.Email, out _))
            {
                return (invoice, customer, null, "Customer email is invalid.");
            }

            var pdfPath = GetAbsoluteInvoicePdfPath(invoiceId);
            if (string.IsNullOrWhiteSpace(pdfPath) || !System.IO.File.Exists(pdfPath))
            {
                return (invoice, customer, null, "Invoice PDF unavailable.");
            }

            return (invoice, customer, pdfPath, null);
        }

        private string? GetAbsoluteInvoicePdfPath(int invoiceId)
        {
            var pdfPath = _billingRepository.GetInvoicePdfFilePathById(invoiceId);
            if (string.IsNullOrWhiteSpace(pdfPath))
            {
                return null;
            }

            return Path.IsPathRooted(pdfPath)
                ? pdfPath
                : Path.Combine(_environment.ContentRootPath, pdfPath);
        }

        #endregion
    }
}
