
import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const STATUS_OPTIONS = [
  "ALL",
  "PENDING",
  "APPROVED",
  "PROCESSING",
  "COMPLETED",
  "REJECTED",
  "FAILED",
];

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  FAILED: "bg-gray-200 text-gray-700",
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatMoney = (amount, currency = "BDT") =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const WithdrawalRequests = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [selected, setSelected] = useState(null);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [adminNote, setAdminNote] = useState("");
  const [transactionReference, setTransactionReference] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load withdrawal requests
  const loadWithdrawals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page };

      if (statusFilter !== "ALL") {
        params.status = statusFilter;
      }

      // Correct API prefix: /wallet/
      const response = await api.get(
        "/wallet/admin/withdrawals/",
        { params }
      );

      const payload = response.data || {};
      const result = payload.results || payload;

      setWithdrawals(result.data || []);

      setPagination({
        count: payload.count || 0,
        next: payload.next || null,
        previous: payload.previous || null,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load withdrawal requests."
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadWithdrawals();
  }, [loadWithdrawals]);

  // Filter changes
  const handleFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    setSelected(null);
  };

  // Admin actions
  const handleAction = async (action) => {
    if (!selected) return;

    if (
      (action === "REJECT" || action === "FAIL") &&
      !adminNote.trim()
    ) {
      setError(
        action === "REJECT"
          ? "Please enter a rejection reason."
          : "Please enter a failure reason."
      );
      return;
    }

    if (
      action === "COMPLETE" &&
      !transactionReference.trim()
    ) {
      setError("Please enter the transaction reference.");
      return;
    }

    const actionLabels = {
      APPROVE: "approve",
      REJECT: "reject",
      PROCESS: "mark as processing",
      COMPLETE: "complete",
      FAIL: "mark as failed",
    };

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabels[action]} this withdrawal?`
      )
    ) {
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const body = { action };

      if (["APPROVE", "REJECT", "FAIL"].includes(action)) {
        body.admin_note = adminNote.trim();
      }

      if (action === "COMPLETE") {
        body.transaction_reference =
          transactionReference.trim();
      }

      // Correct API prefix: /wallet/
      const response = await api.post(
        `/wallet/admin/withdrawals/${selected.id}/review/`,
        body
      );

      setSuccess(
        response.data?.message ||
        "Withdrawal request updated successfully."
      );

      setSelected(null);
      setAdminNote("");
      setTransactionReference("");

      await loadWithdrawals();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to process withdrawal request."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Local search
  const filteredWithdrawals = withdrawals.filter((item) => {
    const query = search.toLowerCase();

    return (
      String(item.id).includes(query) ||
      (item.student_name || "").toLowerCase().includes(query) ||
      (item.account_reference || "").toLowerCase().includes(query) ||
      (item.payment_method || "").toLowerCase().includes(query) ||
      (item.transaction_reference || "").toLowerCase().includes(query)
    );
  });

  const closeModal = () => {
    setSelected(null);
    setAdminNote("");
    setTransactionReference("");
    setError("");
  };

  // Actions based on current status
  const renderActions = () => {
    if (!selected) return null;

    switch (selected.status) {
      case "PENDING":
        return (
          <>
            <button
              type="button"
              disabled={processing}
              onClick={() => handleAction("APPROVE")}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Approve
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => handleAction("REJECT")}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              Reject
            </button>
          </>
        );

      case "APPROVED":
        return (
          <button
            type="button"
            disabled={processing}
            onClick={() => handleAction("PROCESS")}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
          >
            Mark Processing
          </button>
        );

      case "PROCESSING":
        return (
          <>
            <button
              type="button"
              disabled={processing}
              onClick={() => handleAction("COMPLETE")}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              Complete Withdrawal
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => handleAction("FAIL")}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              Mark Failed
            </button>
          </>
        );

      default:
        return null;
    }
  };

  // Current page status counts
  const statusCounts = STATUS_OPTIONS.slice(1).reduce(
    (counts, status) => {
      counts[status] = withdrawals.filter(
        (item) => item.status === status
      ).length;

      return counts;
    },
    {}
  );

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Withdrawal Requests
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review and manage student wallet withdrawal requests.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Status Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STATUS_OPTIONS.slice(1).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => handleFilterChange(status)}
            className={`rounded-xl border bg-white p-4 text-left transition hover:border-blue-400 ${
              statusFilter === status
                ? "border-blue-500 ring-2 ring-blue-100"
                : "border-gray-200"
            }`}
          >
            <p className="text-xs text-gray-500">
              {status}
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {statusCounts[status] || 0}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student, request ID, account..."
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => handleFilterChange(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All Statuses" : status}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadWithdrawals}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {/* Withdrawal Table */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="font-semibold text-gray-900">
              All Withdrawal Requests
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {pagination.count} total requests
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading withdrawal requests...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">

              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3 font-medium">Request</th>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-5 py-3 font-medium">Account</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredWithdrawals.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">

                    <td className="px-5 py-4 font-semibold">
                      #{item.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {item.student_name || "Unknown"}
                      </p>

                      <p className="text-xs text-gray-500">
                        Student ID: {item.student_id}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatMoney(item.amount, item.currency)}
                    </td>

                    <td className="px-5 py-4">
                      {item.payment_method}
                    </td>

                    <td className="px-5 py-4">
                      {item.account_reference}
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[item.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(item);
                          setAdminNote(item.admin_note || "");
                          setTransactionReference(
                            item.transaction_reference || ""
                          );
                          setError("");
                          setSuccess("");
                        }}
                        className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        View Details
                      </button>
                    </td>

                  </tr>
                ))}

                {filteredWithdrawals.length === 0 && (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      No withdrawal requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t p-4">
          <p className="text-xs text-gray-500">
            Page {page} · {pagination.count} requests
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!pagination.previous || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={!pagination.next || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Withdrawal Request #{selected.id}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Request details and admin actions
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5 p-5">

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Current Status
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[selected.status] || ""
                  }`}
                >
                  {selected.status}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["Student", selected.student_name],
                  ["Student ID", selected.student_id],
                  [
                    "Amount",
                    formatMoney(selected.amount, selected.currency),
                  ],
                  ["Payment Method", selected.payment_method],
                  ["Account Details", selected.account_reference],
                  ["Request Date", formatDate(selected.created_at)],
                  ["Reviewed At", formatDate(selected.reviewed_at)],
                  ["Processed At", formatDate(selected.processed_at)],
                  ["Completed At", formatDate(selected.completed_at)],
                  [
                    "Transaction Reference",
                    selected.transaction_reference,
                  ],
                  ["Reviewed By", selected.reviewed_by],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-gray-50 p-3"
                  >
                    <p className="text-xs text-gray-500">
                      {label}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium text-gray-900">
                      {value || "—"}
                    </p>
                  </div>
                ))}
              </div>

              {/* Admin Note */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Admin Note
                  {(selected.status === "PENDING" ||
                    selected.status === "PROCESSING") && (
                    <span className="text-red-500"> *</span>
                  )}
                </label>

                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={3}
                  placeholder="Add review note or rejection/failure reason..."
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Transaction Reference */}
              {selected.status === "PROCESSING" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Transaction Reference *
                  </label>

                  <input
                    type="text"
                    value={transactionReference}
                    onChange={(e) =>
                      setTransactionReference(e.target.value)
                    }
                    maxLength={150}
                    placeholder="Enter bKash/Nagad/Bank transaction reference"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {(selected.status === "REJECTED" ||
                selected.status === "FAILED") && (
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">
                    Previous Admin Note
                  </p>

                  <p className="mt-1 text-sm text-gray-800">
                    {selected.admin_note || "—"}
                  </p>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap justify-end gap-2 border-t p-5">
              <button
                type="button"
                onClick={closeModal}
                disabled={processing}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Close
              </button>

              {renderActions()}
            </div>

            {processing && (
              <p className="px-5 pb-4 text-right text-xs text-gray-500">
                Processing request...
              </p>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default WithdrawalRequests;
