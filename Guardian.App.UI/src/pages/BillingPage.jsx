import { useState } from "react";
import { Header } from "../components/Layout/Header";
import { BillingStatCard } from "../components/Billing/BillingStatCard";
import { BillingHeading } from "../components/Billing/BillingHeading";
import { InvoiceDetailView } from "../components/Billing/InvoiceDetailView/InvoiceDetailView";
import { GenerateInvoiceModal } from "../components/Billing/GenerateInvoiceModal";
import { BulkSendInvoicesModal } from "../components/Billing/BulkSendInvoicesModal";
import { BillingWorkspace } from "../components/Billing/BillingWorkspace/BillingWorkspace";
import {
  useBilling,
  useInvoices,
  useInvoiceDetails,
  useInvoiceDownload,
} from "../utils/hooks";
import {
  getInvoices,
  downloadSelectedInvoices,
  sendInvoiceByCustomerEmail,
  sendSelectedInvoices,
} from "../services/billingService";
import "../components/Dashboard/Dashboard.css";
import "../components/Billing/BillingPage.css";

export function BillingPage() {
  const pageSize = 10;
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [account, setAccount] = useState("All Accounts");
  const [status, setStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [selectedInvoiceIDs, setSelectedInvoiceIDs] = useState([]);
  const [bulkSendInvoiceIDs, setBulkSendInvoiceIDs] = useState(null);
  const [isDownloadingSelected, setIsDownloadingSelected] = useState(false);
  const [summaryRefresh, setSummaryRefresh] = useState(0);

  const { invoices, setInvoices, generateInvoices, isGenerating } =
    useInvoices();

  const downloadInvoice = useInvoiceDownload();

  const selectedInvoiceData = invoices.find(
    (invoice) => invoice.invoiceID === selectedInvoice,
  );

  const invoiceDetails = useInvoiceDetails(selectedInvoiceData?.invoiceID);

  const { accounts, visibleInvoices } = useBilling(
    invoices,
    account,
    status,
    searchQuery,
  );
  const totalPages = Math.max(1, Math.ceil(visibleInvoices.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);

  const billingPeriodLabel = getBillingPeriodLabel(invoices);

  function updateSearchQuery(value) {
    setSearchQuery(value);
    setCurrentPage(1);
    setSelectedInvoiceIDs([]);
  }
  const updateAccountFilter = (value) => {
    setAccount(value);
    setCurrentPage(1);
    setSelectedInvoiceIDs([]);
  };
  const updateStatusFilter = (value) => {
    setStatus(value);
    setCurrentPage(1);
    setSelectedInvoiceIDs([]);
  };

  async function handleSend(invoice) {
    try {
      const response = await sendInvoiceByCustomerEmail(invoice.invoiceID);
      if (response.isSuccess) {
        setInvoices((current) =>
          current.map((currentInvoice) =>
            currentInvoice.invoiceID === invoice.invoiceID
              ? { ...currentInvoice, status: "Sent" }
              : currentInvoice,
          ),
        );
        setSummaryRefresh((value) => value + 1);
      } else {
        alert(response.message || "Unable to send the invoice.");
      }
    } catch (error) {
      console.error("Error sending invoice:", error);
      alert(
        error?.response?.data?.message ||
          "Unable to send the invoice. Please try again.",
      );
    }
  }

  async function handleBulkSend(invoiceIDs) {
    const response = await sendSelectedInvoices(invoiceIDs);
    setSelectedInvoiceIDs([]);
    if (response.successCount > 0) {
      setSummaryRefresh((value) => value + 1);
    }

    const completedInvoiceIDs = response.results
      .filter((result) => result.isSuccess)
      .map((result) => result.invoiceID);
    setInvoices((current) =>
      current.map((invoice) =>
        completedInvoiceIDs.includes(invoice.invoiceID)
          ? { ...invoice, status: "Sent" }
          : invoice,
      ),
    );

    try {
      const refreshed = await getInvoices();
      setInvoices(refreshed.invoices);
      return response;
    } catch (error) {
      console.error("Error refreshing invoices after bulk send:", error);
      return {
        ...response,
        refreshWarning: true,
      };
    }
  }

  function openBulkSendConfirmation() {
    setBulkSendInvoiceIDs([...selectedInvoiceIDs]);
  }

  async function handleDownloadSelected() {
    setIsDownloadingSelected(true);
    try {
      const zip = await downloadSelectedInvoices(selectedInvoiceIDs);
      const url = URL.createObjectURL(zip);
      const link = document.createElement("a");
      link.href = url;
      link.download = "selected-invoices.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Error downloading selected invoices:", error);
      let message = "Unable to download the selected invoices. Please try again.";
      if (error?.response?.data instanceof Blob) {
        try {
          const details = JSON.parse(await error.response.data.text());
          message = details.message || message;
        } catch (parseError) {
          console.error("Unable to read download error details:", parseError);
        }
      } else {
        message = error?.response?.data?.message || message;
      }
      alert(message);
    } finally {
      setIsDownloadingSelected(false);
    }
  }

  async function handleGenerate(billingPeriod) {
    const response = await generateInvoices(billingPeriod);

    if (response.isSuccess) {
      setSummaryRefresh((value) => value + 1);
      setIsGenerateOpen(false);
      alert(response.message);
    } else {
      alert(response.message);
    }
  }

  if (selectedInvoiceData) {
    return (
      <main className="page dashboard-page">
        <Header activeView="Billing" setActiveView={() => {}} />

        <section className="page-content billing-page-content">
          <InvoiceDetailView
            invoice={selectedInvoiceData}
            invoiceDetails={invoiceDetails}
            onBack={() => setSelectedInvoice(null)}
            onSend={handleSend}
            onPreview={downloadInvoice}
          />
        </section>
      </main>
    );
  }

  return (
    <main className="page dashboard-page">
      <Header activeView="Billing" setActiveView={() => {}} />

      <section className="page-content billing-page-content">
        <BillingHeading
          setIsGenerateOpen={setIsGenerateOpen}
          isGenerating={isGenerating}
        />

        <BillingStatCard refreshKey={summaryRefresh} />

        <BillingWorkspace
          account={account}
          accounts={accounts}
          setAccount={updateAccountFilter}
          searchQuery={searchQuery}
          setSearchQuery={updateSearchQuery}
          status={status}
          setStatus={updateStatusFilter}
          visibleInvoices={visibleInvoices}
          billingPeriodLabel={billingPeriodLabel}
          setSelectedInvoice={setSelectedInvoice}
          selectedInvoiceIDs={selectedInvoiceIDs}
          setSelectedInvoiceIDs={setSelectedInvoiceIDs}
          onSendSelected={openBulkSendConfirmation}
          onDownloadSelected={handleDownloadSelected}
          isDownloadingSelected={isDownloadingSelected}
          currentPage={activePage}
          pageSize={pageSize}
          totalPages={totalPages}
          onPage={setCurrentPage}
        />
      </section>

      {isGenerateOpen && (
        <GenerateInvoiceModal
          accounts={accounts}
          setIsGenerateOpen={setIsGenerateOpen}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />
      )}
      {bulkSendInvoiceIDs && (
        <BulkSendInvoicesModal
          invoiceIDs={bulkSendInvoiceIDs}
          onClose={() => setBulkSendInvoiceIDs(null)}
          onSend={handleBulkSend}
        />
      )}
    </main>
  );
}

function getBillingPeriodLabel(invoices) {
  const latestPeriod = invoices.reduce((latest, invoice) => {
    const period = invoice.billingPeriodStart || invoice.period;
    const timestamp = Date.parse(period);
    return Number.isNaN(timestamp) || timestamp <= latest ? latest : timestamp;
  }, 0);

  return latestPeriod
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
      }).format(latestPeriod)
    : "All Billing Periods";
}
