import { useEffect, useState } from "react";
import { useMemo } from "react";
import {
  getInvoices,
  generateBulkInvoices,
  getInvoiceDetails,
  getInvoicePdf,
} from "../services/billingService";

export function useDropdownMenu() {
  //stores currently opened dropdown.
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => {
    //skip if menu closed
    if (!openMenu) return;

    //close menu when clicking outside
    function closeMenu(event) {
      //checks: user click outside of action button, dropdown menu
      if (
        !event.target.closest?.(".row-actions-trigger, .asset-actions-dropdown")
      ) {
        //if yes: close menu
        setOpenMenu(null);
      }
    }

    //close menu on scroll: prevents menu floating in wrong position.
    function closeMenuOnScroll() {
      setOpenMenu(null);
    }
    //Register Events:
    //Listen for clicks
    document.addEventListener("mousedown", closeMenu);
    //Listen for scrolling
    window.addEventListener("scroll", closeMenuOnScroll, true);

    return () => {
      //remove click and scroll listeners
      document.removeEventListener("mousedown", closeMenu);
      window.removeEventListener("scroll", closeMenuOnScroll, true);
    };
  }, [openMenu]);

  return {
    openMenu,
    setOpenMenu,
  };
}

export function useBilling(invoices, account, status, searchQuery) {
  const accounts = useMemo(
    () => [...new Set(invoices.map((invoice) => invoice.account))],
    [invoices],
  );

  const visibleInvoices = useMemo(
    () =>
      invoices.filter(
        (invoice) =>
          (account === "All Accounts" || invoice.account === account) &&
          (status === "All" || invoice.status === status) &&
          (!searchQuery ||
            [
              invoice.invoiceNumber,
              invoice.account,
              invoice.period,
              invoice.status,
            ].some((value) =>
              value?.toLowerCase().includes(searchQuery.toLowerCase()),
            )),
      ),
    [invoices, account, status, searchQuery],
  );

  const totals = useMemo(
    () =>
      invoices.reduce(
        (result, invoice) => {
          result.total += invoice.amount;

          const key = invoice.status.toLowerCase();

          if (key in result) {
            result[key] += invoice.amount;
          }

          if (`${key}Count` in result) {
            result[`${key}Count`] += 1;
          }

          return result;
        },
        {
          total: 0,
          paid: 0,
          pending: 0,
          overdue: 0,
          paidCount: 0,
          pendingCount: 0,
          overdueCount: 0,
        },
      ),
    [invoices],
  );

  return {
    accounts,
    visibleInvoices,
    totals,
  };
}

export function useInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    async function fetchInvoices() {
      try {
        const data = await getInvoices();
        setInvoices(data.invoices);
      } catch (error) {
        console.error("Error fetching invoices:", error);
      }
    }

    fetchInvoices();
  }, []);

  async function generateInvoices(billingPeriod) {
    try {
      setIsGenerating(true);

      const response = await generateBulkInvoices(`${billingPeriod}-01`);

      if (response.isSuccess) {
        const data = await getInvoices();
        setInvoices(data.invoices);
      }

      return response;
    } catch (error) {
      console.error("Error generating invoices:", error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }

  return {
    invoices,
    setInvoices,
    generateInvoices,
    isGenerating,
  };
}

export function useInvoiceDetails(invoiceID) {
  const [invoiceDetails, setInvoiceDetails] = useState(null);

  useEffect(() => {
    async function load() {
      if (!invoiceID) return;

      try {
        const data = await getInvoiceDetails(invoiceID);
        setInvoiceDetails(data.invoiceDetails);
      } catch (error) {
        console.error(error);
      }
    }

    load();
  }, [invoiceID]);

  return invoiceDetails;
}

export function useInvoiceDownload() {
  async function downloadInvoice(invoice) {
    try {
      const pdf = await getInvoicePdf(invoice.invoiceID);
      const pdfUrl = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
    } catch (error) {
      console.error("Error downloading invoice PDF:", error);
      alert("Unable to download the invoice PDF. Please try again.");
    }
  }

  return downloadInvoice;
}
