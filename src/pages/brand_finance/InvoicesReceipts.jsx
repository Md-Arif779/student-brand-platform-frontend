
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Receipt,
  RefreshCw,
  Search,
  Download,
  Printer,
  Eye,
  CheckCircle2,
  Clock3,
  XCircle,
  CreditCard,
  CalendarDays,
  FileText,
  AlertCircle,
  X,
  LoaderCircle,
} from "lucide-react";
import api from "../../api/axios";

const formatAmount = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  return `${currency === "BDT" ? "৳" : currency + " "}${value.toLocaleString(
    "en-BD",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  switch (status?.toUpperCase()) {
    case "SUCCESS":
      return "bg-green-100 text-green-700";

    case "PENDING":
      return "bg-yellow-100 text-yellow-700";

    case "FAILED":
    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getPaymentType = (type) => {
  switch (type) {
    case "MEMBERSHIP":
      return "Membership Subscription";

    case "GIG_FUNDING":
      return "GIG Funding";

    default:
      return type || "Payment";
  }
};

function SummaryCard({ title, value, description, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    yellow: "bg-yellow-50 text-yellow-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function ReceiptPreview({ payment, onClose }) {
  if (!payment) return null;

  const receiptNumber = `RCP-${String(payment.id).padStart(5, "0")}`;

  const printReceipt = () => {
    const printWindow = window.open("", "_blank", "width=850,height=750");

    if (!printWindow) {
      alert("Please allow pop-ups to print your receipt.");
      return;
    }

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt ${receiptNumber}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            color: #1f2937;
            padding: 40px;
            max-width: 800px;
            margin: auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            border-bottom: 2px solid #4f46e5;
            padding-bottom: 20px;
          }
          h1 { color: #4338ca; margin: 0; }
          .muted { color: #6b7280; font-size: 13px; }
          .success {
            display: inline-block;
            background: #dcfce7;
            color: #15803d;
            padding: 7px 14px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
          }
          .section { margin-top: 30px; }
          .row {
            display: flex;
            justify-content: space-between;
            padding: 13px 0;
            border-bottom: 1px solid #e5e7eb;
            gap: 20px;
          }
          .row span:first-child { color: #6b7280; }
          .row strong { text-align: right; }
          .total {
            margin-top: 25px;
            padding: 20px;
            background: #eef2ff;
            display: flex;
            justify-content: space-between;
            font-size: 19px;
            font-weight: bold;
          }
          .footer {
            margin-top: 45px;
            border-top: 1px solid #e5e7eb;
            padding-top: 20px;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          @media print {
            body { padding: 10px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Payment Receipt</h1>
            <p class="muted">Student–Brand Opportunity Marketplace</p>
          </div>
          <div style="text-align:right">
            <strong>${receiptNumber}</strong>
            <p class="muted">${formatDate(payment.paid_at)}</p>
            <span class="success">PAID</span>
          </div>
        </div>

        <div class="section">
          <h3>Payment Information</h3>

          <div class="row">
            <span>Payment ID</span>
            <strong>#${payment.id}</strong>
          </div>

          <div class="row">
            <span>Transaction ID</span>
            <strong>${payment.tran_id || "N/A"}</strong>
          </div>

          <div class="row">
            <span>Payment Type</span>
            <strong>${getPaymentType(payment.payment_type)}</strong>
          </div>

          <div class="row">
            <span>Payment Gateway</span>
            <strong>${payment.gateway || "N/A"}</strong>
          </div>

          <div class="row">
            <span>Payment Date</span>
            <strong>${formatDateTime(payment.paid_at)}</strong>
          </div>

          <div class="row">
            <span>Related Record</span>
            <strong>
              ${
                payment.gig
                  ? `GIG #${payment.gig}`
                  : payment.subscription
                    ? `Subscription #${payment.subscription}`
                    : "N/A"
              }
            </strong>
          </div>
        </div>

        <div class="total">
          <span>Total Paid</span>
          <span>${formatAmount(payment.amount, payment.currency)}</span>
        </div>

        <div class="footer">
          <p>This receipt confirms that the payment was successfully processed.</p>
          <p>Receipt Reference: ${receiptNumber}</p>
          <p>Generated electronically. No physical signature is required.</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Receipt className="text-indigo-600" size={21} />
            <h2 className="font-bold text-gray-900">
              Receipt Preview
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-indigo-600 pb-5 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-2xl font-bold text-indigo-700">
                Payment Receipt
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Student–Brand Opportunity Marketplace
              </p>
            </div>

            <div className="sm:text-right">
              <p className="font-bold text-gray-900">
                RCP-{String(payment.id).padStart(5, "0")}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {formatDate(payment.paid_at)}
              </p>

              <span className="mt-2 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                PAID
              </span>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="mb-3 font-bold text-gray-900">
              Payment Information
            </h3>

            {[
              ["Payment ID", `#${payment.id}`],
              ["Transaction ID", payment.tran_id || "N/A"],
              ["Payment Type", getPaymentType(payment.payment_type)],
              ["Payment Gateway", payment.gateway || "N/A"],
              ["Payment Date", formatDateTime(payment.paid_at)],
              [
                "Related Record",
                payment.gig
                  ? `GIG #${payment.gig}`
                  : payment.subscription
                    ? `Subscription #${payment.subscription}`
                    : "N/A",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-gray-100 py-3 text-sm"
              >
                <span className="text-gray-500">{label}</span>
                <span className="break-all text-right font-semibold text-gray-800">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl bg-indigo-50 p-5">
            <span className="font-bold text-indigo-900">
              Total Paid
            </span>

            <span className="text-xl font-bold text-indigo-700">
              {formatAmount(payment.amount, payment.currency)}
            </span>
          </div>

          <div className="mt-6 rounded-lg bg-gray-50 p-4 text-center text-xs leading-6 text-gray-500">
            This receipt confirms that the payment was successfully
            processed. Generated electronically. No physical signature
            is required.
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={printReceipt}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Printer size={17} />
              Print / Save as PDF
            </button>

            <button
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InvoicesReceipts() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/payments/history/");

      const result = response.data?.data ?? response.data;

      const paymentList = Array.isArray(result)
        ? result
        : result?.results || result?.payments || [];

      setPayments(paymentList);
    } catch (err) {
      console.error("Payment history error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load payment receipts. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const successfulPayments = useMemo(
    () =>
      payments.filter(
        (payment) => payment.status?.toUpperCase() === "SUCCESS"
      ),
    [payments]
  );

  const totalPaid = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const pendingCount = payments.filter(
    (payment) => payment.status?.toUpperCase() === "PENDING"
  ).length;

  const failedCount = payments.filter((payment) =>
    ["FAILED", "CANCELLED"].includes(payment.status?.toUpperCase())
  ).length;

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesFilter =
        filter === "ALL" ||
        payment.status?.toUpperCase() === filter;

      const query = search.toLowerCase();

      const matchesSearch =
        String(payment.id).includes(query) ||
        String(payment.tran_id || "").toLowerCase().includes(query) ||
        getPaymentType(payment.payment_type).toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [payments, filter, search]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading invoices and receipts...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Invoices & Receipts
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View your successful payment receipts and transaction records.
          </p>
        </div>

        <button
          onClick={() => fetchPayments(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <div>
            <p className="font-semibold">Unable to load payment records</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {!error && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Payments"
              value={payments.length}
              description="All payment records"
              icon={CreditCard}
              color="blue"
            />

            <SummaryCard
              title="Successful Payments"
              value={successfulPayments.length}
              description="Eligible for receipts"
              icon={CheckCircle2}
              color="green"
            />

            <SummaryCard
              title="Pending Payments"
              value={pendingCount}
              description="Awaiting confirmation"
              icon={Clock3}
              color="yellow"
            />

            <SummaryCard
              title="Failed / Cancelled"
              value={failedCount}
              description="Unsuccessful payments"
              icon={XCircle}
              color="red"
            />
          </div>

          {/* Total Paid */}
          <div className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
                <Receipt size={23} />
              </div>

              <div>
                <p className="text-sm font-medium text-indigo-700">
                  Total Successfully Paid
                </p>

                <h2 className="mt-1 text-2xl font-bold text-indigo-900">
                  {formatAmount(totalPaid)}
                </h2>
              </div>
            </div>
          </div>

          {/* Payment / Receipt List */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-bold text-gray-900">
                    Payment Receipts
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {filteredPayments.length} payment record(s) found
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search transaction..."
                      className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 sm:w-64"
                    />
                  </div>

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">All Status</option>
                    <option value="SUCCESS">Successful</option>
                    <option value="PENDING">Pending</option>
                    <option value="FAILED">Failed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredPayments.length === 0 ? (
              <div className="p-12 text-center">
                <FileText
                  size={40}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-3 font-bold text-gray-800">
                  No payment records found
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Try changing your search or status filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Payment / Receipt
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Payment Type
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Transaction ID
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Amount
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Payment Date
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 font-semibold">
                        Status
                      </th>

                      <th className="whitespace-nowrap px-5 py-4 text-right font-semibold">
                        Receipt
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredPayments.map((payment) => {
                      const isSuccessful =
                        payment.status?.toUpperCase() === "SUCCESS";

                      return (
                        <tr
                          key={payment.id}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="whitespace-nowrap px-5 py-4">
                            <p className="text-sm font-bold text-gray-900">
                              Payment #{payment.id}
                            </p>

                            {isSuccessful && (
                              <p className="mt-1 text-xs text-gray-500">
                                RCP-{String(payment.id).padStart(5, "0")}
                              </p>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            <p className="text-sm font-medium text-gray-800">
                              {getPaymentType(payment.payment_type)}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {payment.gig
                                ? `GIG #${payment.gig}`
                                : payment.subscription
                                  ? `Subscription #${payment.subscription}`
                                  : "N/A"}
                            </p>
                          </td>

                          <td className="max-w-[210px] px-5 py-4">
                            <p
                              className="truncate text-xs text-gray-600"
                              title={payment.tran_id}
                            >
                              {payment.tran_id || "N/A"}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            <span className="text-sm font-bold text-gray-900">
                              {formatAmount(payment.amount, payment.currency)}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <CalendarDays
                                size={15}
                                className="text-gray-400"
                              />
                              {formatDate(payment.paid_at || payment.created_at)}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(payment.status)}`}
                            >
                              {payment.status}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            {isSuccessful ? (
                              <button
                                onClick={() => setSelectedPayment(payment)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                              >
                                <Eye size={15} />
                                View Receipt
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">
                                Not Available
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">
              <p className="text-xs text-gray-500">
                Only successfully completed payments are eligible for
                receipt generation.
              </p>
            </div>
          </section>
        </>
      )}

      {/* Receipt Modal */}
      {selectedPayment && (
        <ReceiptPreview
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </div>
  );
}
