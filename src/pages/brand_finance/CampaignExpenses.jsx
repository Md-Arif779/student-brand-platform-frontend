
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  Receipt,
  AlertCircle,
} from "lucide-react";
import api from "../../api/axios";

const formatMoney = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "SUCCESS":
      return "bg-green-100 text-green-700";
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    case "FAILED":
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    case "REFUNDED":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function CampaignExpenses() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments/history/");

      const result = response.data?.data;

      let paymentList = [];

      if (Array.isArray(result)) {
        paymentList = result;
      } else if (Array.isArray(result?.results)) {
        paymentList = result.results;
      } else if (Array.isArray(response.data?.results)) {
        paymentList = response.data.results;
      }

      // Only GIG funding payments are campaign expenses.
      const campaignPayments = paymentList.filter(
        (payment) => payment.payment_type === "GIG_FUNDING"
      );

      setPayments(campaignPayments);
    } catch (err) {
      console.error("Campaign expenses error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load campaign expenses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const summary = useMemo(() => {
    const successful = payments.filter(
      (payment) => payment.status === "SUCCESS"
    );

    const pending = payments.filter(
      (payment) => payment.status === "PENDING"
    );

    const failed = payments.filter(
      (payment) =>
        payment.status === "FAILED" ||
        payment.status === "CANCELLED"
    );

    const totalPaid = successful.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    const totalPending = pending.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    return {
      totalPaid,
      totalPending,
      totalPayments: payments.length,
      successfulCount: successful.length,
      pendingCount: pending.length,
      failedCount: failed.length,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const matchesSearch =
        !keyword ||
        String(payment.id).includes(keyword) ||
        String(payment.gig || "").includes(keyword) ||
        (payment.tran_id || "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" || payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const stats = [
    {
      title: "Total Campaign Expenses",
      value: formatMoney(summary.totalPaid),
      description: "Successfully paid GIG funding",
      icon: Wallet,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-100",
    },
    {
      title: "Successful Payments",
      value: summary.successfulCount,
      description: "Completed funding transactions",
      icon: CheckCircle2,
      iconColor: "text-green-600",
      iconBg: "bg-green-100",
    },
    {
      title: "Pending Payments",
      value: formatMoney(summary.totalPending),
      description: `${summary.pendingCount} pending transactions`,
      icon: Clock,
      iconColor: "text-yellow-600",
      iconBg: "bg-yellow-100",
    },
    {
      title: "Failed / Cancelled",
      value: summary.failedCount,
      description: "Unsuccessful transactions",
      icon: XCircle,
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Campaign Expenses
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your GIG funding expenses and campaign payment history.
            </p>
          </div>

          <button
            onClick={fetchExpenses}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-gray-900">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-lg p-3 ${stat.iconBg}`}>
                    <Icon size={22} className={stat.iconColor} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Expense Information */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex gap-3">
            <Receipt className="mt-0.5 shrink-0 text-blue-600" size={20} />
            <div>
              <h3 className="font-semibold text-blue-900">
                Campaign expense calculation
              </h3>
              <p className="mt-1 text-sm text-blue-800">
                Only successful GIG funding payments are included in total
                campaign expenses. Membership and subscription payments are
                excluded. Pending payments are displayed separately.
              </p>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Campaign Payment History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                All GIG funding transactions associated with your campaigns.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by payment ID, GIG ID or transaction ID..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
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

          {loading ? (
            <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
              <RefreshCw size={20} className="animate-spin" />
              Loading campaign expenses...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt size={40} className="mx-auto text-gray-300" />
              <h3 className="mt-3 font-semibold text-gray-800">
                No campaign expenses found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                No GIG funding transactions match your search or filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Payment ID</th>
                      <th className="px-5 py-4 font-semibold">Campaign</th>
                      <th className="px-5 py-4 font-semibold">
                        Transaction ID
                      </th>
                      <th className="px-5 py-4 font-semibold">Gateway</th>
                      <th className="px-5 py-4 font-semibold">Amount</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                          #{payment.id}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          GIG #{payment.gig ?? "—"}
                        </td>

                        <td className="max-w-[220px] truncate px-5 py-4 text-gray-500">
                          {payment.tran_id || "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          {payment.gateway || "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                          {formatMoney(payment.amount, payment.currency)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                          {formatDate(payment.paid_at || payment.created_at)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              payment.status
                            )}`}
                          >
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-gray-200 px-5 py-4 text-sm text-gray-500">
                Showing {filteredPayments.length} of {payments.length} campaign
                transactions
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
