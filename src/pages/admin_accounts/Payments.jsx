
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Eye,
  X,
  Copy,
  Loader2,
  AlertCircle,
  Receipt,
  Calendar,
  User,
  Mail,
  Wallet,
  Hash,
  Filter,
} from "lucide-react";

import api from "../../api/axios";

const ENDPOINT = "/payments/admin/";

const STATUSES = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
];

const formatMoney = (amount, currency = "BDT") => {
  if (amount === null || amount === undefined) return "—";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency || "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    FAILED: "bg-red-50 text-red-700 border-red-200",
    CANCELLED: "bg-gray-100 text-gray-600 border-gray-200",
    REFUNDED: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
};

const getPaymentType = (type) => {
  if (type === "MEMBERSHIP") return "Package Subscription";
  if (type === "GIG_FUNDING") return "GIG Funding";
  return type || "—";
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
        status
      )}`}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function DetailItem({ label, value, copyable = false }) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "—"
      : String(value);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(displayValue);
    } catch {
      // Clipboard permission may not be available.
    }
  };

  return (
    <div className="min-w-0">
      <p className="text-xs font-medium capitalize text-gray-500">
        {label}
      </p>

      <div className="mt-1 flex items-center gap-2">
        <p className="break-all text-sm font-semibold text-gray-800">
          {displayValue}
        </p>

        {copyable && displayValue !== "—" && (
          <button
            type="button"
            onClick={copy}
            title="Copy"
            className="shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <Copy size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get(ENDPOINT);

      setPayments(
        Array.isArray(response.data?.data)
          ? response.data.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const counts = useMemo(() => {
    return {
      total: payments.length,
      pending: payments.filter((p) => p.status === "PENDING").length,
      success: payments.filter((p) => p.status === "SUCCESS").length,
      failed: payments.filter((p) => p.status === "FAILED").length,
      refunded: payments.filter((p) => p.status === "REFUNDED").length,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        payment.status === statusFilter;

      const matchesType =
        typeFilter === "ALL" ||
        payment.payment_type === typeFilter;

      const searchable = [
        payment.id,
        payment.brand_name,
        payment.brand_email,
        payment.tran_id,
        payment.gateway_transaction_id,
        payment.bank_transaction_id,
        payment.validation_id,
        payment.gateway,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        matchesType &&
        (!keyword || searchable.includes(keyword))
      );
    });
  }, [payments, search, statusFilter, typeFilter]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <CreditCard size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Payment Management
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Monitor all brand payment transactions across ReachKet.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchPayments(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            {
              label: "Total Payments",
              value: counts.total,
              icon: CreditCard,
              color: "text-indigo-600",
              bg: "bg-indigo-50",
            },
            {
              label: "Pending",
              value: counts.pending,
              icon: Clock,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Successful",
              value: counts.success,
              icon: CheckCircle2,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
            {
              label: "Failed",
              value: counts.failed,
              icon: XCircle,
              color: "text-red-600",
              bg: "bg-red-50",
            },
            {
              label: "Refunded",
              value: counts.refunded,
              icon: RotateCcw,
              color: "text-purple-600",
              bg: "bg-purple-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {item.label}
                    </p>

                    <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
                      {item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brand, email, transaction ID..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Payment Types</option>
              <option value="MEMBERSHIP">Package Subscription</option>
              <option value="GIG_FUNDING">GIG Funding</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                All Transactions
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredPayments.length} transaction(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 size={30} className="animate-spin text-indigo-600" />
              <p className="mt-3 text-sm">Loading transactions...</p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-full bg-gray-100 p-4 text-gray-400">
                <Receipt size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No payment records found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Payment</th>
                    <th className="px-5 py-4 font-semibold">Brand</th>
                    <th className="px-5 py-4 font-semibold">Gateway</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Transaction ID</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-gray-900">
                          #{payment.id}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {getPaymentType(payment.payment_type)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {payment.brand_name || "Unknown Brand"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {payment.brand_email || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                          {payment.gateway || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-gray-900">
                          {formatMoney(payment.amount, payment.currency)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[180px] truncate text-sm text-gray-700">
                          {payment.gateway_transaction_id ||
                            payment.tran_id ||
                            "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {formatDate(payment.created_at)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={payment.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedPayment(payment)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Payment Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Transaction #{selectedPayment.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div>
                  <p className="text-xs text-gray-500">Payment Status</p>
                  <div className="mt-2">
                    <StatusBadge status={selectedPayment.status} />
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500">Payment Amount</p>

                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatMoney(
                      selectedPayment.amount,
                      selectedPayment.currency
                    )}
                  </p>
                </div>
              </div>

              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <User size={17} className="text-indigo-600" />
                  Brand Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Company Name"
                    value={selectedPayment.brand_name}
                  />

                  <DetailItem
                    label="Brand Email"
                    value={selectedPayment.brand_email}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <CreditCard size={17} className="text-indigo-600" />
                  Transaction Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Payment ID"
                    value={selectedPayment.id}
                  />

                  <DetailItem
                    label="Payment Type"
                    value={getPaymentType(selectedPayment.payment_type)}
                  />

                  <DetailItem
                    label="Gateway"
                    value={selectedPayment.gateway}
                  />

                  <DetailItem
                    label="Transaction Reference"
                    value={selectedPayment.tran_id}
                    copyable
                  />

                  <DetailItem
                    label="Gateway Transaction ID"
                    value={selectedPayment.gateway_transaction_id}
                    copyable
                  />

                  <DetailItem
                    label="Bank Transaction ID"
                    value={selectedPayment.bank_transaction_id}
                    copyable
                  />

                  <DetailItem
                    label="Validation ID"
                    value={selectedPayment.validation_id}
                    copyable
                  />

                  <DetailItem
                    label="Currency"
                    value={selectedPayment.currency}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Wallet size={17} className="text-indigo-600" />
                  Related Records
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Subscription ID"
                    value={selectedPayment.subscription}
                  />

                  <DetailItem
                    label="GIG ID"
                    value={selectedPayment.gig}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Calendar size={17} className="text-indigo-600" />
                  Payment Timeline
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Created At"
                    value={formatDate(selectedPayment.created_at)}
                  />

                  <DetailItem
                    label="Verified At"
                    value={formatDate(selectedPayment.verified_at)}
                  />

                  <DetailItem
                    label="Paid At"
                    value={formatDate(selectedPayment.paid_at)}
                  />

                  <DetailItem
                    label="Last Updated"
                    value={formatDate(selectedPayment.updated_at)}
                  />
                </div>
              </section>
            </div>

            <div className="flex justify-end border-t border-gray-200 px-5 py-4">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
