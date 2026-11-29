using Guardian.App.Manager.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;

namespace Guardian.App.Manager.Repositories
{
    public class PdfService :IPdfService
    {
        private readonly IBillingRepository _billingRepository;

        public PdfService(IBillingRepository billingRepository)
        {
            _billingRepository = billingRepository;
        }
       
        public Task<string?> GenerateInvoicePdf(int userId,int? invoiceId)
        {
            var invoice = _billingRepository.GetInvoiceById(userId,invoiceId);

            var details = _billingRepository.GetInvoiceDetails(userId,invoiceId);

            var folder = Path.Combine(Directory.GetCurrentDirectory(),"UploadedFiles", "Invoices", DateTime.UtcNow.Year.ToString(), DateTime.UtcNow.Month.ToString("00"));

            Directory.CreateDirectory(folder);

            var fileName = $"{invoice?.InvoiceNumber}.pdf";
            var fullPath = Path.Combine(folder, fileName);
            try
            {
                Document.Create(container =>
                {
                    container.Page(page =>
                    {
                        page.Size(PageSizes.A4);
                        page.MarginHorizontal(40);
                        page.MarginVertical(38);

                        page.DefaultTextStyle(x => x.FontSize(10).FontFamily("Roboto").FontColor("#172033"));

                        // =========================================================
                        // HEADER
                        // =========================================================
                        page.Header().Column(column =>
                        {
                            column.Spacing(14);
                            column.Item().Row(row =>
                            {
                                // LEFT - BRAND
                                row.RelativeItem().Column(left =>
                                {
                                    left.Item()
                                        .Text("GUARDIAN")
                                        .FontSize(24)
                                        .Bold()
                                        .FontColor("#17365d")
                                        .LetterSpacing(0.1f);

                                    left.Item()
                                        .PaddingTop(3)
                                        .Text("Fleet Monitoring & Asset Management")
                                        .FontSize(9)
                                        .FontColor("#66758a");
                                });

                                // RIGHT - INVOICE DETAILS
                                row.ConstantItem(255).Column(right =>
                                {
                                    right.Item()
                                        .AlignRight()
                                        .Text("INVOICE")
                                        .FontSize(21)
                                        .Bold()
                                        .FontColor("#17365d");

                                    right.Item().PaddingTop(7);

                                    right.Item().Row(r =>
                                    {
                                        r.ConstantItem(78).Text("Invoice #").FontSize(9).FontColor("#66758a");
                                        r.RelativeItem().AlignRight().Text(invoice?.InvoiceNumber ?? "Not available").Bold();
                                    });

                                    right.Item().PaddingTop(4).Row(r =>
                                    {
                                        r.ConstantItem(78).Text("Invoice Date").FontSize(9).FontColor("#66758a");
                                        r.RelativeItem().AlignRight().Text($"{invoice?.InvoiceDate:dd-MMM-yyyy}").Bold();
                                    });

                                    right.Item().PaddingTop(4).Row(r =>
                                    {
                                        r.ConstantItem(78).Text("Due Date").FontSize(9).FontColor("#66758a");
                                        r.RelativeItem().AlignRight().Text($"{invoice?.DueDate:dd-MMM-yyyy}").Bold();
                                    });

                                    right.Item().PaddingTop(4).Row(r =>
                                    {
                                        r.ConstantItem(78).Text("Billing Period").FontSize(9).FontColor("#66758a");
                                        r.RelativeItem().AlignRight().Text(
                                            $"{invoice?.BillingPeriodStart:dd-MMM-yyyy} - " +
                                            $"{invoice?.BillingPeriodEnd:dd-MMM-yyyy}")
                                        .Bold();
                                    });
                                });
                            });
                            column.Item()
                            .PaddingTop(14)
                            .PaddingBottom(14)
                            .LineHorizontal(1)
                            .LineColor("#d7e0ea");
                        });

                        // =========================================================
                        // CONTENT
                        // =========================================================
                        page.Content().Column(column =>
                        {
                            column.Spacing(14);

                            // =====================================================
                            // BILL TO
                            // =====================================================
                            column.Item()
                            .Border(0.8f)
                            .BorderColor("#d7e0ea")
                            .Background("#f7f9fc")
                            .PaddingHorizontal(12)
                            .PaddingVertical(10)
                            .Column(col =>
                            {
                                col.Item().Text("Bill To").FontSize(11).Bold().FontColor("#17365d");
                                
                                col.Item().PaddingTop(7).Text(invoice?.Account).FontSize(12).Bold();
                            });

                            // =====================================================
                            // INVOICE TABLE
                            // =====================================================
                            column.Item().Table(table =>
                            {
                                table.ColumnsDefinition(columns =>
                                {
                                    columns.ConstantColumn(90);
                                    columns.RelativeColumn();
                                    columns.ConstantColumn(45);
                                    columns.ConstantColumn(90);
                                });

                                // HEADER
                                table.Header(header =>
                                {
                                    header.Cell()
                                        .Background("#17365d")
                                        .PaddingVertical(11)
                                        .PaddingHorizontal(8)
                                        .Text("Asset No")
                                        .Bold()
                                        .FontColor(Colors.White);

                                    header.Cell()
                                        .Background("#17365d")
                                        .PaddingVertical(11)
                                        .PaddingHorizontal(8)
                                        .Text("Description")
                                        .Bold()
                                        .FontColor(Colors.White);

                                    header.Cell()
                                        .Background("#17365d")
                                        .PaddingVertical(11)
                                        .PaddingHorizontal(8)
                                        .AlignCenter()
                                        .Text("Qty")
                                        .Bold()
                                        .FontColor(Colors.White);

                                    header.Cell()
                                        .Background("#17365d")
                                        .PaddingVertical(11)
                                        .PaddingHorizontal(8)
                                        .AlignRight()
                                        .Text("Amount")
                                        .Bold()
                                        .FontColor(Colors.White);
                                });

                                // BODY
                                int index = 0;
                                foreach (var item in details)
                                {
                                    var background = index % 2 == 0 ? "#ffffff" : "#f7f9fc";

                                    table.Cell()
                                        .Background(background)
                                        .BorderLeft(0.4f)
                                        .BorderRight(0.4f)
                                        .BorderBottom(0.6f)
                                        .BorderColor("#d7e0ea")
                                        .PaddingVertical(9)
                                        .PaddingHorizontal(8)
                                        .Text(item?.AssetNumber ?? "");

                                    table.Cell()
                                        .Background(background)
                                        .BorderLeft(0.4f)
                                        .BorderRight(0.4f)
                                        .BorderBottom(0.6f)
                                        .BorderColor("#d7e0ea")
                                        .PaddingVertical(9)
                                        .PaddingHorizontal(8)
                                        .Text(item?.Description ?? "Monthly Rental Fee");

                                    table.Cell()
                                        .Background(background)
                                        .BorderLeft(0.4f)
                                        .BorderRight(0.4f)
                                        .BorderBottom(0.6f)
                                        .BorderColor("#d7e0ea")
                                        .PaddingVertical(9)
                                        .PaddingHorizontal(8)
                                        .AlignCenter()
                                        .Text("1");

                                    table.Cell()
                                        .Background(background)
                                        .BorderLeft(0.4f)
                                        .BorderRight(0.4f)
                                        .BorderBottom(0.6f)
                                        .BorderColor("#d7e0ea")
                                        .PaddingVertical(9)
                                        .PaddingHorizontal(8)
                                        .AlignRight()
                                        .Text($"${item?.Amount:N2}");

                                    index++;
                                }
                            });


                            // =====================================================
                            // PAYMENT + SUMMARY
                            // =====================================================
                            column.Item().PaddingTop(14).Row(row =>
                            {
                                // -------------------------------------------------
                                // PAYMENT INFORMATION
                                // -------------------------------------------------

                                row.RelativeItem()
                                    .Border(0.8f)
                                    .BorderColor("#d7e0ea")
                                    .PaddingHorizontal(10)
                                    .PaddingVertical(9)
                                    .Column(col =>
                                    {
                                        col.Item()
                                        .Text("Payment Information")
                                        .FontSize(11)
                                        .Bold()
                                        .FontColor("#17365d");
                                        
                                        col.Item()
                                        .PaddingTop(6)
                                        .Table(paymentTable =>
                                        {
                                            paymentTable.ColumnsDefinition(columns =>
                                            {
                                                columns.ConstantColumn(100);
                                                columns.RelativeColumn();
                                            });
                                            
                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("Bank Name")
                                            .Bold();

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("Demo Bank");

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("Account Name")
                                            .Bold();

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("Guardian");

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("Account No")
                                            .Bold();

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("1234567890");

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("IBAN")
                                            .Bold();

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("AE12XXXXXXXXXXXX");

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("SWIFT")
                                            .Bold();

                                            paymentTable.Cell()
                                            .PaddingVertical(2)
                                            .Text("DEMOAEAD");
                                        });
                                        col.Item()
                                        .PaddingTop(6)
                                        .Text(text =>
                                        {
                                            text.Span("Payment Reference: ")
                                            .Bold();
                                            
                                            text.Span(invoice?.InvoiceNumber ?? "Not available");
                                        });
                                        
                                        col.Item()
                                        .PaddingTop(3)
                                        .Text("Please include this reference when making payment.")
                                        .FontSize(8)
                                        .FontColor("#66758a");
                                    });
                                
                                // -------------------------------------------------
                                // SUMMARY
                                // -------------------------------------------------

                                row.ConstantItem(234)
                                    .PaddingLeft(14)
                                    .Table(summaryTable =>
                                    {
                                        summaryTable.ColumnsDefinition(columns =>
                                        {
                                            columns.RelativeColumn();
                                            columns.ConstantColumn(112);
                                        });

                                        // SUBTOTAL
                                        summaryTable.Cell()
                                            .PaddingVertical(7)
                                            .Text("Subtotal")
                                            .FontColor("#4b5b70");

                                        summaryTable.Cell()
                                            .PaddingVertical(7)
                                            .AlignRight()
                                            .Text($"${invoice?.SubTotal:N2}");

                                        // TAX
                                        summaryTable.Cell()
                                            .PaddingVertical(7)
                                            .Text("Tax")
                                            .FontColor("#4b5b70");

                                        summaryTable.Cell()
                                            .PaddingVertical(7)
                                            .AlignRight()
                                            .Text($"${invoice?.TaxAmount:N2}");

                                        // TOTAL
                                        summaryTable.Cell()
                                            .Background("#eaf1f8")
                                            .PaddingHorizontal(9)
                                            .PaddingTop(8)
                                            .PaddingBottom(8)
                                            .Text("TOTAL")
                                            .FontSize(12)
                                            .Bold()
                                            .FontColor("#17365d");

                                        summaryTable.Cell()
                                            .Background("#eaf1f8")
                                            .PaddingHorizontal(9)
                                            .PaddingTop(8)
                                            .PaddingBottom(8)
                                            .AlignRight()
                                            .Text($"${invoice?.TotalAmount:N2}")
                                            .FontSize(20)
                                            .Bold()
                                            .FontColor("#17365d");
                                    });
                            });


                            // =========================================================
                            // FOOTER
                            // =========================================================
                            column.Item()
                            .PaddingTop(22)
                            .Column(footer =>
                            {
                                footer.Item()
                                .LineHorizontal(0.8f)
                                .LineColor("#d7e0ea");
                                
                                footer.Item()
                                .PaddingTop(7)
                                .AlignCenter()
                                .Text("Thank you for your business.")
                                .Bold()
                                .FontColor("#17365d");
                                
                                footer.Item()
                                .PaddingTop(3)
                                .AlignCenter()
                                .Text(text =>
                                {
                                    text.Span("For billing inquiries: ")
                                    .FontSize(9)
                                    .FontColor("#66758a");
                                    
                                    text.Span("billing@example.com")
                                    .FontSize(9)
                                    .Bold()
                                    .FontColor("#17365d");
                                });
                                
                                footer.Item()
                                .PaddingTop(6)
                                .AlignCenter()
                                .Text("GUARDIAN")
                                .FontSize(9)
                                .Bold()
                                .FontColor("#17365d");
                                
                                footer.Item()
                                .AlignCenter()
                                .Text("Fleet Monitoring & Asset Management")
                                .FontSize(7)
                                .FontColor("#66758a");
                            });

                        });

                    });
                }).GeneratePdf(fullPath);
            }
            
            catch (Exception ex)
            {
                throw new Exception($"PDF Generation Failed: {ex}");
            }
            return Task.FromResult<string?>(Path.Combine(
                "UploadedFiles",
                "Invoices",
                DateTime.UtcNow.Year.ToString(),
                DateTime.UtcNow.Month.ToString("00"),
                fileName));
        }
    }
}
