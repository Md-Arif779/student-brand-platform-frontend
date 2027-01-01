
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  Building2,
  User,
  Mail,
  Calendar,
  ExternalLink,
  Copy,
  X,
  Loader2,
  AlertCircle,
  FileImage,
  Wallet,
  Receipt,
  Filter,
} from "lucide-react";

import api from "../../api/axios";

const LIST_ENDPOINT = "/payments/admin/manual/";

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

const formatMoney = (amount, currency = "BDT") => {
  if (amount === null || amount === undefined || amount === "") return "—";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency || "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const getStatusStyle = (status) => {
  switch (status) {
    case "SUCCESS":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "FAILED":
      return "bg-red-50 text-red-700 border-red-200";

    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

const getPaymentType = (type) => {
  if (type === "MEMBERSHIP") return "Package Subscription";
  if (type === "GIG_FUNDING") return "GIG Funding";

  return type || "—";
};

function StatusBadge({ status }) {
  const normalized = status || "UNKNOWN";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
        normalized
      )}`}
    >
      {normalized}
    </span>
  );
}

function DetailItem({ label, value, copyable = false }) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "—"
      : String(value);

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(displayValue);
    } catch {
      // Clipboard permission may not be available.
    }
  };

  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500">{label}</p>

      <div className="mt-1 flex items-center gap-2">
        <p className="break-all text-sm font-semibold text-gray-800">
          {displayValue}
        </p>

        {copyable && displayValue !== "—" && (
          <button
            type="button"
            onClick={copyValue}
            className="shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            title="Copy"
          >
            <Copy size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function ManualPaymentReview() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [reviewAction, setReviewAction] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [reviewing, setReviewing] = useState(false);

  const [notice, setNotice] = useState({
    type: "",
    message: "",
  });

  const fetchPayments = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get(LIST_ENDPOINT);

      const result = response.data?.data;

      setPayments(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load manual payments. Please try again."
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
      approved: payments.filter((p) => p.status === "SUCCESS").length,
      rejected: payments.filter((p) => p.status === "FAILED").length,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "ALL" || payment.status === statusFilter;

      const matchesType =
        typeFilter === "ALL" || payment.payment_type === typeFilter;

      const searchableText = [
        payment.id,
        payment.brand_name,
        payment.brand_email,
        payment.manual_transaction_id,
        payment.sender_account_number,
        payment.tran_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword || searchableText.includes(keyword);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [payments, search, statusFilter, typeFilter]);

  const openDetails = (payment) => {
    setSelectedPayment(payment);
    setReviewAction("");
    setAdminNote("");
    setNotice({ type: "", message: "" });
  };

  const closeDetails = () => {
    if (reviewing) return;

    setSelectedPayment(null);
    setReviewAction("");
    setAdminNote("");
  };

  const startReview = (action) => {
    setReviewAction(action);
    setAdminNote("");
    setNotice({ type: "", message: "" });
  };

  const submitReview = async () => {
    if (!selectedPayment || !reviewAction || reviewing) return;

    if (reviewAction === "REJECT" && !adminNote.trim()) {
      setNotice({
        type: "error",
        message: "Please provide a rejection reason.",
      });
      return;
    }

    setReviewing(true);
    setNotice({ type: "", message: "" });

    try {
      const response = await api.post(
        `/payments/admin/manual/${selectedPayment.id}/review/`,
        {
          action: reviewAction,
          admin_note: adminNote.trim(),
        }
      );

      const updatedPayment = response.data?.data;

      if (updatedPayment) {
        setPayments((previous) =>
          previous.map((payment) =>
            payment.id === updatedPayment.id
              ? updatedPayment
              : payment
          )
        );
      }

      setNotice({
        type: "success",
        message:
          response.data?.message || "Payment review completed successfully.",
      });

      setReviewAction("");
      setAdminNote("");

      await fetchPayments(true);

      setSelectedPayment((previous) => {
        if (!previous) return null;

        if (updatedPayment) return updatedPayment;

        return previous;
      });
    } catch (err) {
      setNotice({
        type: "error",
        message:
          err.response?.data?.message ||
          err.response?.data?.errors?.admin_note?.[0] ||
          err.response?.data?.errors?.action?.[0] ||
          "Payment review failed. Please try again.",
      });
    } finally {
      setReviewing(false);
    }
  };

  const getAccountSnapshot = (payment) => {
    const snapshot = payment?.payment_account_snapshot;

    if (!snapshot) return [];

    if (typeof snapshot === "string") {
      try {
        const parsed = JSON.parse(snapshot);

        return Object.entries(parsed);
      } catch {
        return [["Account details", snapshot]];
      }
    }

    if (typeof snapshot === "object") {
      return Object.entries(snapshot);
    }

    return [];
  };

  const isPending = selectedPayment?.status === "PENDING";

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-indigo-100 p-2.5 text-indigo-700">
                <Receipt size={23} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Manual Payment Review
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Review and verify brand-submitted payment transactions.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchPayments(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Submissions
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {counts.total}
                </h2>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <CreditCard size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Pending Review
                </p>
                <h2 className="mt-2 text-3xl font-bold text-amber-600">
                  {counts.pending}
                </h2>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Approved
                </p>
                <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                  {counts.approved}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Rejected
                </p>
                <h2 className="mt-2 text-3xl font-bold text-red-600">
                  {counts.rejected}
                </h2>
              </div>

              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <XCircle size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Notice */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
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
                placeholder="Search brand, transaction ID..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                <option value="PENDING">Pending</option>
                <option value="SUCCESS">Approved</option>
                <option value="FAILED">Rejected</option>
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

        {/* Payment Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                Payment Submissions
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredPayments.length} submission(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 size={30} className="animate-spin text-indigo-600" />
              <p className="mt-3 text-sm">Loading payment submissions...</p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
              <div className="rounded-full bg-gray-100 p-4 text-gray-400">
                <Receipt size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No payment submissions found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Payment</th>
                    <th className="px-5 py-4 font-semibold">Brand</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Transaction ID</th>
                    <th className="px-5 py-4 font-semibold">Submitted</th>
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
                        <p className="text-sm font-semibold text-gray-900">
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
                        <p className="text-sm font-bold text-gray-900">
                          {formatMoney(
                            payment.submitted_amount,
                            payment.currency
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[180px] truncate text-sm font-medium text-gray-700">
                          {payment.manual_transaction_id || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {formatDate(payment.manual_submitted_at)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={payment.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDetails(payment)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          <Eye size={15} />
                          Review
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
            if (e.target === e.currentTarget) closeDetails();
          }}
        >
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Payment Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Submission #{selectedPayment.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={reviewing}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5 sm:p-6">

              {/* Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div>
                  <p className="text-xs text-gray-500">Payment Status</p>
                  <div className="mt-2">
                    <StatusBadge status={selectedPayment.status} />
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500">Submitted Amount</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatMoney(
                      selectedPayment.submitted_amount,
                      selectedPayment.currency
                    )}
                  </p>
                </div>
              </div>

              {/* Brand Information */}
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

              {/* Payment Information */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <CreditCard size={17} className="text-indigo-600" />
                  Payment Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Payment Type"
                    value={getPaymentType(selectedPayment.payment_type)}
                  />

                  <DetailItem
                    label="Gateway"
                    value={selectedPayment.gateway}
                  />

                  <DetailItem
                    label="Payment ID"
                    value={selectedPayment.id}
                  />

                  <DetailItem
                    label="Payment Reference"
                    value={selectedPayment.tran_id}
                    copyable
                  />

                  <DetailItem
                    label="Currency"
                    value={selectedPayment.currency}
                  />

                  <DetailItem
                    label="Expected Amount"
                    value={formatMoney(
                      selectedPayment.amount,
                      selectedPayment.currency
                    )}
                  />

                  <DetailItem
                    label="Submitted Amount"
                    value={formatMoney(
                      selectedPayment.submitted_amount,
                      selectedPayment.currency
                    )}
                  />

                  <DetailItem
                    label="Submission Date"
                    value={formatDate(selectedPayment.manual_submitted_at)}
                  />
                </div>
              </section>

              {/* Sender Information */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Wallet size={17} className="text-indigo-600" />
                  Transaction Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Sender Account Number"
                    value={selectedPayment.sender_account_number}
                    copyable
                  />

                  <DetailItem
                    label="Transaction ID"
                    value={selectedPayment.manual_transaction_id}
                    copyable
                  />
                </div>
              </section>

              {/* Payment Account Snapshot */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Building2 size={17} className="text-indigo-600" />
                  Payment Account Details
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  {getAccountSnapshot(selectedPayment).length > 0 ? (
                    getAccountSnapshot(selectedPayment).map(([key, value]) => (
                      <DetailItem
                        key={key}
                        label={String(key).replaceAll("_", " ")}
                        value={
                          typeof value === "object"
                            ? JSON.stringify(value)
                            : value
                        }
                      />
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No payment account snapshot available.
                    </p>
                  )}
                </div>
              </section>

              {/* Payment Proof */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <FileImage size={17} className="text-indigo-600" />
                  Payment Proof
                </h3>

                {selectedPayment.payment_proof ? (
                  <div className="rounded-xl border border-gray-200 p-4">
                    <a
                      href={selectedPayment.payment_proof}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <ExternalLink size={16} />
                      Open Payment Proof
                    </a>

                    <div className="mt-4 overflow-hidden rounded-lg bg-gray-100">
                      <img
                        src={selectedPayment.payment_proof}
                        alt="Payment proof"
                        className="max-h-[350px] w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                    No payment proof uploaded.
                  </div>
                )}
              </section>

              {/* Previous Review */}
              {selectedPayment.manual_reviewed_at && (
                <section>
                  <h3 className="mb-3 text-sm font-bold text-gray-900">
                    Previous Review Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                    <DetailItem
                      label="Reviewed By"
                      value={selectedPayment.reviewer_email}
                    />

                    <DetailItem
                      label="Reviewed At"
                      value={formatDate(selectedPayment.manual_reviewed_at)}
                    />

                    <div className="sm:col-span-2">
                      <DetailItem
                        label="Admin Note"
                        value={selectedPayment.manual_admin_note}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* Review Notice */}
              {notice.message && (
                <div
                  className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
                    notice.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {notice.type === "success" ? (
                    <CheckCircle2 size={18} className="shrink-0" />
                  ) : (
                    <AlertCircle size={18} className="shrink-0" />
                  )}

                  <p>{notice.message}</p>
                </div>
              )}

              {/* Review Action Form */}
              {isPending && (
                <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                  <h3 className="font-bold text-gray-900">
                    Admin Review Action
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Verify the transaction before approving or rejecting it.
                  </p>

                  {!reviewAction ? (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => startReview("APPROVE")}
                        className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={18} />
                        Approve Payment
                      </button>

                      <button
                        type="button"
                        onClick={() => startReview("REJECT")}
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                      >
                        <XCircle size={18} />
                        Reject Payment
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-sm font-bold ${
                            reviewAction === "APPROVE"
                              ? "text-emerald-700"
                              : "text-red-700"
                          }`}
                        >
                          {reviewAction === "APPROVE"
                            ? "Approve this payment"
                            : "Reject this payment"}
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setReviewAction("");
                            setAdminNote("");
                            setNotice({ type: "", message: "" });
                          }}
                          className="text-xs font-semibold text-gray-500 hover:text-gray-800"
                        >
                          Cancel
                        </button>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Admin Note{" "}
                          {reviewAction === "REJECT" && (
                            <span className="text-red-600">*</span>
                          )}
                        </label>

                        <textarea
                          rows={3}
                          value={adminNote}
                          onChange={(e) => setAdminNote(e.target.value)}
                          maxLength={1000}
                          placeholder={
                            reviewAction === "REJECT"
                              ? "Explain why this payment is being rejected..."
                              : "Optional verification note..."
                          }
                          className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                          {adminNote.length}/1000
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={submitReview}
                        disabled={
                          reviewing ||
                          (reviewAction === "REJECT" && !adminNote.trim())
                        }
                        className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          reviewAction === "APPROVE"
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-red-600 hover:bg-red-700"
                        }`}
                      >
                        {reviewing ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Processing...
                          </>
                        ) : reviewAction === "APPROVE" ? (
                          <>
                            <CheckCircle2 size={17} />
                            Confirm Approval
                          </>
                        ) : (
                          <>
                            <XCircle size={17} />
                            Confirm Rejection
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </section>
              )}

              {!isPending && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-600">
                  This payment has already been reviewed.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-gray-200 px-5 py-4">
              <button
                type="button"
                onClick={closeDetails}
                disabled={reviewing}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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

export default ManualPaymentReview;
