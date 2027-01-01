
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Eye,
  X,
  CheckCircle,
  XCircle,
  Clock,
  Wallet,
  AlertCircle,
  Loader2,
} from "lucide-react";

import api from "../../api/axios";

const STATUS_OPTIONS = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
];

const statusStyle = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
  PROCESSING: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString();
};

const formatAmount = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

export default function RefundManagement() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedRefund, setSelectedRefund] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [adminNote, setAdminNote] = useState("");
  const [gatewayRefundId, setGatewayRefundId] = useState("");

  const fetchRefunds = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);

      setError("");

      const response = await api.get("/payments/admin/refunds/");

      const data = response.data?.data || [];
      setRefunds(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load refund requests."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const filteredRefunds = useMemo(() => {
    return refunds.filter((refund) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        refund.status === statusFilter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        String(refund.id).includes(query) ||
        String(refund.payment_transaction_id || "")
          .toLowerCase()
          .includes(query) ||
        String(refund.brand_name || "")
          .toLowerCase()
          .includes(query) ||
        String(refund.brand_email || "")
          .toLowerCase()
          .includes(query) ||
        String(refund.requester_email || "")
          .toLowerCase()
          .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [refunds, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      total: refunds.length,
      pending: refunds.filter((r) => r.status === "PENDING").length,
      processing: refunds.filter((r) => r.status === "PROCESSING").length,
      completed: refunds.filter((r) => r.status === "COMPLETED").length,
      totalAmount: refunds
        .filter((r) => r.status === "COMPLETED")
        .reduce((sum, r) => sum + Number(r.amount || 0), 0),
    };
  }, [refunds]);

  const openDetails = (refund) => {
    setSelectedRefund(refund);
    setAdminNote(refund.admin_note || "");
    setGatewayRefundId(refund.gateway_refund_id || "");
    setActionError("");
    setActionMessage("");
    setModalOpen(true);
  };

  const closeDetails = () => {
    if (actionLoading) return;

    setModalOpen(false);
    setSelectedRefund(null);
    setActionError("");
    setActionMessage("");
  };

  const runAction = async (endpoint, payload = {}) => {
    if (!selectedRefund) return;

    try {
      setActionLoading(true);
      setActionError("");
      setActionMessage("");

      const response = await api.post(
        `/payments/admin/refunds/${selectedRefund.id}/${endpoint}/`,
        payload
      );

      setActionMessage(
        response.data?.message || "Refund updated successfully."
      );

      await fetchRefunds(true);

      if (response.data?.data) {
        setSelectedRefund(response.data.data);
        setAdminNote(response.data.data.admin_note || "");
        setGatewayRefundId(
          response.data.data.gateway_refund_id || ""
        );
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to process this refund action."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const reviewRefund = async (action) => {
    if (
      action === "REJECT" &&
      !adminNote.trim()
    ) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    await runAction("review", {
      action,
      admin_note: adminNote.trim(),
    });
  };

  const startProcessing = async () => {
    await runAction("processing");
  };

  const completeRefund = async () => {
    if (!gatewayRefundId.trim()) {
      setActionError("Refund transaction reference is required.");
      return;
    }

    await runAction("complete", {
      gateway_refund_id: gatewayRefundId.trim(),
      gateway_response: {},
    });
  };

  const failRefund = async () => {
    if (!adminNote.trim()) {
      setActionError("Please provide a failure reason.");
      return;
    }

    await runAction("fail", {
      admin_note: adminNote.trim(),
    });
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Refund Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage brand refund requests.
          </p>
        </div>

        <button
          onClick={() => fetchRefunds(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Requests"
          value={stats.total}
          icon={Wallet}
          color="bg-gray-100 text-gray-700"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon={RefreshCw}
          color="bg-purple-100 text-purple-700"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />
        <StatCard
          title="Completed Amount"
          value={formatAmount(stats.totalAmount)}
          icon={Wallet}
          color="bg-blue-100 text-blue-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search refund ID, brand, email or transaction..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Refund table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
            <Loader2 className="animate-spin" size={20} />
            Loading refund requests...
          </div>
        ) : filteredRefunds.length === 0 ? (
          <div className="py-16 text-center">
            <AlertCircle
              size={32}
              className="mx-auto mb-3 text-gray-400"
            />
            <p className="font-medium text-gray-700">
              No refund requests found.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr className="text-xs uppercase text-gray-500">
                  <th className="px-5 py-4">Refund</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Requested</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRefunds.map((refund) => (
                  <tr
                    key={refund.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        #{refund.id}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Payment #{refund.payment}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">
                        {refund.brand_name || "—"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {refund.brand_email || refund.requester_email || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-800">
                        {refund.payment_transaction_id || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {formatAmount(refund.amount)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(refund.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyle[refund.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {refund.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openDetails(refund)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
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

      <p className="text-sm text-gray-500">
        Showing {filteredRefunds.length} of {refunds.length} refund requests.
      </p>

      {/* Details modal */}
      {modalOpen && selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Refund #{selectedRefund.id}
                </h2>
                <p className="text-sm text-gray-500">
                  Refund request details and actions
                </p>
              </div>

              <button
                onClick={closeDetails}
                disabled={actionLoading}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Status */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Current Status
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyle[selectedRefund.status] ||
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {selectedRefund.status}
                </span>
              </div>

              {/* Information */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["Refund Amount", formatAmount(selectedRefund.amount)],
                  ["Payment ID", `#${selectedRefund.payment}`],
                  [
                    "Payment Transaction",
                    selectedRefund.payment_transaction_id || "—",
                  ],
                  ["Brand", selectedRefund.brand_name || "—"],
                  ["Brand Email", selectedRefund.brand_email || "—"],
                  [
                    "Requested By",
                    selectedRefund.requester_email || "—",
                  ],
                  [
                    "Reviewed By",
                    selectedRefund.reviewer_email || "Not reviewed",
                  ],
                  [
                    "Gateway Refund ID",
                    selectedRefund.gateway_refund_id || "—",
                  ],
                  ["Requested At", formatDate(selectedRefund.created_at)],
                  ["Processed At", formatDate(selectedRefund.processed_at)],
                  ["Completed At", formatDate(selectedRefund.completed_at)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-gray-200 p-3"
                  >
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="mt-1 break-words text-sm font-medium text-gray-900">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Brand reason */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Brand Refund Reason
                </label>
                <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                  {selectedRefund.reason || "No reason provided."}
                </div>
              </div>

              {/* Admin note */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Admin Note / Reason
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={3}
                  placeholder="Enter admin note or rejection/failure reason..."
                  disabled={
                    actionLoading ||
                    !["PENDING", "PROCESSING"].includes(
                      selectedRefund.status
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Gateway reference */}
              {selectedRefund.status === "PROCESSING" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Gateway Refund Transaction Reference *
                  </label>
                  <input
                    value={gatewayRefundId}
                    onChange={(e) =>
                      setGatewayRefundId(e.target.value)
                    }
                    placeholder="Enter refund transaction reference"
                    disabled={actionLoading}
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {/* Feedback */}
              {actionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {actionError}
                </div>
              )}

              {actionMessage && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {actionMessage}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 border-t pt-5">
                {selectedRefund.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => reviewRefund("APPROVE")}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={16} />
                      Approve Refund
                    </button>

                    <button
                      onClick={() => reviewRefund("REJECT")}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Reject Refund
                    </button>
                  </>
                )}

                {selectedRefund.status === "APPROVED" && (
                  <button
                    onClick={startProcessing}
                    disabled={actionLoading}
                    className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                  >
                    <RefreshCw size={16} />
                    Start Processing
                  </button>
                )}

                {selectedRefund.status === "PROCESSING" && (
                  <>
                    <button
                      onClick={completeRefund}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={16} />
                      Complete Refund
                    </button>

                    <button
                      onClick={failRefund}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Mark Failed
                    </button>
                  </>
                )}

                {actionLoading && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 size={17} className="animate-spin" />
                    Processing...
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-500">
                Only the actions allowed for the current refund status are available.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
