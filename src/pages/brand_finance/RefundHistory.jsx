
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Receipt,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  CalendarDays,
  RotateCcw,
} from "lucide-react";
import api from "../../api/axios";

const statusConfig = {
  PENDING: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-700",
    icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    color: "bg-blue-100 text-blue-700",
    icon: CheckCircle2,
  },
  SUCCESS: {
    label: "Refunded",
    color: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  REFUNDED: {
    label: "Refunded",
    color: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    color: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  FAILED: {
    label: "Failed",
    color: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  PROCESSING: {
    label: "Processing",
    color: "bg-purple-100 text-purple-700",
    icon: RotateCcw,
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

export default function RefundHistory() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchRefunds = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/payments/refunds/history/");

      const result = response.data?.data ?? response.data;

      let refundList = [];

      if (Array.isArray(result)) {
        refundList = result;
      } else if (Array.isArray(result?.results)) {
        refundList = result.results;
      } else if (Array.isArray(result?.refunds)) {
        refundList = result.refunds;
      }

      setRefunds(refundList);
    } catch (err) {
      console.error("Refund history error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load refund history. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRefunds();
  }, [fetchRefunds]);

  const summary = useMemo(() => {
    return {
      total: refunds.length,
      pending: refunds.filter(
        (item) => item.status === "PENDING" ||
          item.status === "PROCESSING"
      ).length,
      refunded: refunds.filter(
        (item) =>
          item.status === "SUCCESS" ||
          item.status === "REFUNDED"
      ).length,
      rejected: refunds.filter(
        (item) =>
          item.status === "REJECTED" ||
          item.status === "FAILED"
      ).length,
    };
  }, [refunds]);

  const filteredRefunds = useMemo(() => {
    return refunds.filter((refund) => {
      const matchesStatus =
        statusFilter === "ALL" || refund.status === statusFilter;

      const searchValue = [
        refund.id,
        refund.payment,
        refund.payment_id,
        refund.transaction_id,
        refund.tran_id,
        refund.reason,
        refund.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchValue.includes(searchTerm.toLowerCase())
      );
    });
  }, [refunds, statusFilter, searchTerm]);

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
          <RefreshCw
            className="mx-auto animate-spin text-blue-600"
            size={32}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading refund history...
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
            Refund History
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your refund requests and their current status.
          </p>
        </div>

        <button
          onClick={() => fetchRefunds(true)}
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
            onClick={() => fetchRefunds()}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Requests"
          value={summary.total}
          subtitle="All refund requests"
          icon={Receipt}
        />

        <SummaryCard
          title="Pending"
          value={summary.pending}
          subtitle="Awaiting processing"
          icon={Clock}
        />

        <SummaryCard
          title="Refunded"
          value={summary.refunded}
          subtitle="Successfully refunded"
          icon={CheckCircle2}
        />

        <SummaryCard
          title="Rejected / Failed"
          value={summary.rejected}
          subtitle="Unsuccessful requests"
          icon={XCircle}
        />
      </div>

      {/* Refund Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Refund Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredRefunds.length} request(s) found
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
                placeholder="Search refund..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="APPROVED">Approved</option>
              <option value="SUCCESS">Refunded</option>
              <option value="REFUNDED">Refunded</option>
              <option value="REJECTED">Rejected</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {filteredRefunds.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Receipt size={42} className="mx-auto text-gray-300" />

            <h3 className="mt-4 text-base font-semibold text-gray-800">
              No refund requests found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {refunds.length === 0
                ? "Your refund requests will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4 font-semibold">
                    Refund ID
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Payment ID
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Refund Amount
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Request Date
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRefunds.map((refund) => {
                  const config =
                    statusConfig[refund.status] ||
                    statusConfig.PENDING;

                  const StatusIcon = config.icon;

                  return (
                    <tr
                      key={refund.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">
                          #{refund.id}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-gray-800">
                          #{refund.payment_id || refund.payment || "N/A"}
                        </span>

                        {refund.transaction_id && (
                          <p className="mt-1 text-xs text-gray-500">
                            {refund.transaction_id}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">
                          {formatAmount(
                            refund.amount ??
                              refund.refund_amount ??
                              refund.payment_amount,
                            refund.currency || "BDT"
                          )}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays
                            size={15}
                            className="text-gray-400"
                          />
                          {formatDate(
                            refund.created_at ||
                              refund.requested_at ||
                              refund.updated_at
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
