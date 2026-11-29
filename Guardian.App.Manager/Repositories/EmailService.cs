using Guardian.App.Manager.Interfaces;
using System.Net.Mail;
using System.Net;
using Guardian.App.Entities.Models;
using Microsoft.Extensions.Options;

namespace Guardian.App.Manager.Repositories
{
    public class EmailService:IEmailService
    {
        private readonly EmailSettings _emailSettings;

        public EmailService(IOptions<EmailSettings> options)
        {
            _emailSettings = options.Value;
        }
        public void SendPassCodeByEmail(string email, string passCode)
        {
            try
            {
                using var client = new SmtpClient(_emailSettings.SmtpServer, _emailSettings.SmtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(_emailSettings.SenderEmail, _emailSettings.SenderPassword)
                };

                using var message = new MailMessage(_emailSettings.SenderEmail, email);
                message.Subject = "Guardian Passcode";
                message.Body = $"""
                            Hello,

                            Your Guardian passcode is:{passCode}
                            Please use this passcode to complete your login.

                            Regards,
                            Guardian
                 """;

                client.Send(message);
                //return true;
            }
            catch (Exception)
            {
                //return false;
            }
        }

        public bool SendInvoiceByEmail(string? customerEmail,string? customerName,string? invoiceNumber, decimal? totalAmount,string? dueDate,string? pdfFilePath)
        {
            try
            {
                using var client = new SmtpClient(_emailSettings.SmtpServer, _emailSettings.SmtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(_emailSettings.SenderEmail, _emailSettings.SenderPassword)
                };

                using var message = new MailMessage(_emailSettings.SenderEmail, customerEmail);

                message.Subject = $"Invoice {invoiceNumber} - Guardian";

                message.Body = $"""
                        Dear {customerName},

                        Please find attached Invoice {invoiceNumber}.

                        Amount Due: ${totalAmount:N2}
                        Due Date: {dueDate}

                        Payment instructions are included in the attached invoice.

                        Regards,
                        Guardian Billing Team
                        """;

                if (!string.IsNullOrWhiteSpace(pdfFilePath) && File.Exists(pdfFilePath))
                {
                    var attachment = new Attachment(pdfFilePath);
                    message.Attachments.Add(attachment);
                }

                client.Send(message);
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }
    }
}
