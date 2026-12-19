
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Receipt,
  CalendarDays,
} from "lucide-react";
import api from "../../api/axios";

const statusConfig = {
  SUCCESS: {
    label: "Successful",
    color: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-700",
    icon: Clock,
  },
  FAILED: {
    label: "Failed",
    color: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-gray-100 text-gray-700",
    icon: AlertCircle,
  },
  REFUNDED: {
    label: "Refunded",
    color: "bg-purple-100 text-purple-700",
    icon: Receipt,
  },
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAmount = (amount, currency = "BDT") => {
  const value = Number(amount);

  if (Number.isNaN(value)) return "N/A";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

const getPaymentType = (payment) => {
  const type = payment.payment_type || payment.payment_for || payment.type;

  if (!type) return "Payment";

  const labels = {
    MEMBERSHIP: "Package Subscription",
    GIG_FUNDING: "GIG Funding",
  };

  return labels[type] || type.replaceAll("_", " ");
};

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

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

      let paymentList = [];

      if (Array.isArray(result)) {
        paymentList = result;
      } else if (Array.isArray(result?.results)) {
        paymentList = result.results;
      } else if (Array.isArray(result?.payments)) {
        paymentList = result.payments;
      }

      setPayments(paymentList);
    } catch (err) {
      console.error("Payment history error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load payment history. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const summary = useMemo(() => {
    const successful = payments.filter(
      (item) => item.status === "SUCCESS"
    );

    return {
      total: payments.length,
      successful: successful.length,
      pending: payments.filter((item) => item.status === "PENDING").length,
      failed: payments.filter(
        (item) =>
          item.status === "FAILED" || item.status === "CANCELLED"
      ).length,
      totalPaid: successful.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "ALL" || payment.status === statusFilter;

      const searchValue = [
        payment.id,
        payment.transaction_id,
        payment.tran_id,
        payment.payment_type,
        payment.payment_for,
        payment.type,
        payment.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchValue.includes(
        searchTerm.toLowerCase()
      );

      return matchesStatus && matchesSearch;
    });
  }, [payments, statusFilter, searchTerm]);

  const SummaryCard = ({ title, value, subtitle, icon: Icon }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={23} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-blue-600" size={32} />
          <p className="mt-3 text-sm text-gray-500">
            Loading payment history...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and track all your brand payments and transactions.
          </p>
        </div>

        <button
          onClick={() => fetchPayments(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
          <button
            onClick={() => fetchPayments()}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Payments"
          value={summary.total}
          subtitle="All transactions"
          icon={CreditCard}
        />

        <SummaryCard
          title="Successful"
          value={summary.successful}
          subtitle={`Total paid: ${formatAmount(summary.totalPaid)}`}
          icon={CheckCircle2}
        />

        <SummaryCard
          title="Pending"
          value={summary.pending}
          subtitle="Awaiting confirmation"
          icon={Clock}
        />

        <SummaryCard
          title="Failed / Cancelled"
          value={summary.failed}
          subtitle="Unsuccessful transactions"
          icon={XCircle}
        />
      </div>

      {/* Payment Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Transaction Records
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredPayments.length} transaction(s) found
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
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search transaction..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="SUCCESS">Successful</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CreditCard size={42} className="mx-auto text-gray-300" />
            <h3 className="mt-4 text-base font-semibold text-gray-800">
              No payments found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {payments.length === 0
                ? "Your payment transactions will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4 font-semibold">Transaction</th>
                  <th className="px-5 py-4 font-semibold">Payment Type</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((payment) => {
                  const config =
                    statusConfig[payment.status] || statusConfig.PENDING;

                  const StatusIcon = config.icon;

                  return (
                    <tr
                      key={payment.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          #{payment.id}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {payment.transaction_id ||
                            payment.tran_id ||
                            "Transaction ID unavailable"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-gray-800">
                          {getPaymentType(payment)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">
                          {formatAmount(
                            payment.amount,
                            payment.currency || "BDT"
                          )}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays size={15} className="text-gray-400" />
                          {formatDate(
                            payment.created_at ||
                              payment.payment_date ||
                              payment.updated_at
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.color}`}
                        >
                          <StatusIcon size={14} />
                          {config.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
