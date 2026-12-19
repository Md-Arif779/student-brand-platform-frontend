
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  CheckCircle,
  XCircle,
  Clock,
  PauseCircle,
  PlayCircle,
  AlertCircle,
  FileText,
  Building2,
  CalendarDays,
  Users,
  Wallet,
} from "lucide-react";
import api from "../../api/axios";

const STATUS_OPTIONS = [
  "ALL",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "REJECTED",
  "CHANGES_REQUIRED",
  "PAUSED",
  "IN_PROGRESS",
  "COMPLETED",
  "CLOSED",
];

const statusStyles = {
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  PUBLISHED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  CHANGES_REQUIRED: "bg-orange-100 text-orange-700",
  PAUSED: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-teal-100 text-teal-700",
  CLOSED: "bg-gray-200 text-gray-700",
};

const formatStatus = (status) =>
  (status || "UNKNOWN").replaceAll("_", " ");

const formatDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getAmount = (value, currency = "BDT") => {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  const number = Number(value);

  if (Number.isNaN(number)) return `${currency} ${value}`;

  return `${currency} ${number.toLocaleString("en-BD")}`;
};

const getGigList = (response) => {
  const payload = response?.data?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;

  return [];
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

export default function AdminGigs() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedGig, setSelectedGig] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [noteAction, setNoteAction] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const fetchGigs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/gigs/");
      setGigs(getGigList(response));
    } catch (err) {
      console.error("Admin GIG loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load GIGs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchGigs();
  }, [fetchGigs]);

  const filteredGigs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return gigs.filter((gig) => {
      const matchesStatus =
        statusFilter === "ALL" || gig.status === statusFilter;

      const brandName =
        gig.brand_name ||
        gig.company_name ||
        gig.brand?.company_name ||
        "";

      const categoryName =
        gig.category_name ||
        gig.category?.name ||
        "";

      const matchesSearch =
        !keyword ||
        String(gig.id || "").includes(keyword) ||
        (gig.title || "").toLowerCase().includes(keyword) ||
        brandName.toLowerCase().includes(keyword) ||
        categoryName.toLowerCase().includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [gigs, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGigs.length / pageSize)
  );

  const paginatedGigs = filteredGigs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const summary = useMemo(
    () => ({
      total: gigs.length,
      pending: gigs.filter(
        (gig) =>
          gig.status === "SUBMITTED" ||
          gig.status === "UNDER_REVIEW"
      ).length,
      published: gigs.filter((gig) => gig.status === "PUBLISHED").length,
      rejected: gigs.filter((gig) => gig.status === "REJECTED").length,
      paused: gigs.filter((gig) => gig.status === "PAUSED").length,
    }),
    [gigs]
  );

  const openGigDetails = async (gigId) => {
    try {
      setDetailLoading(true);
      setSelectedGig(null);
      setReviewNote("");
      setNoteAction("");

      const response = await api.get(`/admin/gigs/${gigId}/`);

      setSelectedGig(response.data?.data || null);
    } catch (err) {
      console.error("GIG detail loading error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to load GIG details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const performAction = async (action, note = "") => {
    if (!selectedGig?.id) return;

    const actionLabels = {
      "start-review": "start reviewing this GIG",
      approve: "approve this GIG",
      reject: "reject this GIG",
      "request-changes": "request changes for this GIG",
      publish: "publish this GIG",
      pause: "pause this GIG",
    };

    const confirmation = window.confirm(
      `Are you sure you want to ${actionLabels[action]}?`
    );

    if (!confirmation) return;

    try {
      setActionLoading(true);

      const requiresNote = [
        "reject",
        "request-changes",
        "pause",
      ].includes(action);

      const payload = requiresNote ? { note } : {};

      const response = await api.post(
        `/admin/gigs/${selectedGig.id}/${
          action === "start-review" ||
          action === "approve" ||
          action === "reject" ||
          action === "request-changes"
            ? `moderate/${action}/`
            : `${action}/`
        }`,
        payload
      );

      const updatedGig = response.data?.data;

      if (updatedGig) {
        setSelectedGig(updatedGig);
      }

      setReviewNote("");
      setNoteAction("");

      await fetchGigs(true);

      alert(
        response.data?.message ||
          "GIG action completed successfully."
      );
    } catch (err) {
      console.error("GIG action error:", err);

      const errorData = err.response?.data;

      alert(
        errorData?.message ||
          errorData?.detail ||
          "Unable to complete this action."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleNoteAction = (action) => {
    if (!reviewNote.trim()) {
      alert("Please enter a note before continuing.");
      return;
    }

    performAction(action, reviewNote.trim());
  };

  const getBrandName = (gig) =>
    gig.brand_name ||
    gig.company_name ||
    gig.brand?.company_name ||
    "Brand information unavailable";

  const getCategoryName = (gig) =>
    gig.category_name ||
    gig.category?.name ||
    "Uncategorized";

  const getBudget = (gig) => {
    const currency = gig.currency || "BDT";

    return (
      gig.total_budget ??
      gig.per_student_compensation ??
      gig.compensation_amount ??
      gig.budget ??
      null
    ) !== null
      ? getAmount(
          gig.total_budget ??
            gig.per_student_compensation ??
            gig.compensation_amount ??
            gig.budget,
          currency
        )
      : "Not specified";
  };

  const gigStatus = selectedGig?.status;

  const canStartReview = gigStatus === "SUBMITTED";
  const canModerate = gigStatus === "UNDER_REVIEW";
  const canPublish = gigStatus === "APPROVED" || gigStatus === "PAUSED";
  const canPause = gigStatus === "PUBLISHED";

  const closeDetails = () => {
    setSelectedGig(null);
    setReviewNote("");
    setNoteAction("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            All GIGs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor, review and manage all platform GIG campaigns.
          </p>
        </div>

        <button
          onClick={() => fetchGigs(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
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
            label: "Total GIGs",
            value: summary.total,
            icon: FileText,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Pending Review",
            value: summary.pending,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Published",
            value: summary.published,
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            label: "Rejected",
            value: summary.rejected,
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-50",
          },
          {
            label: "Paused",
            value: summary.paused,
            icon: PauseCircle,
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
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {item.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={22} className={item.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and filter */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by GIG title, ID, brand or category..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === "ALL" ? "All Statuses" : formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 text-sm text-gray-500">
          Showing {filteredGigs.length} of {gigs.length} GIGs
        </div>
      </div>

      {/* GIG table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600" size={28} />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => fetchGigs()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredGigs.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 text-center">
            <FileText size={36} className="text-gray-300" />
            <p className="font-semibold text-gray-700">
              No GIGs found
            </p>
            <p className="text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">GIG</th>
                    <th className="px-5 py-4">Brand</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Budget</th>
                    <th className="px-5 py-4">Deadline</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedGigs.map((gig) => (
                    <tr key={gig.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {gig.title || "Untitled GIG"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          ID: #{gig.id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {getBrandName(gig)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {getCategoryName(gig)}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        {getBudget(gig)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(gig.deadline)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={gig.status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openGigDetails(gig.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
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

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail loading */}
      {detailLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="rounded-xl bg-white p-6 text-center shadow-xl">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-blue-600"
            />
            <p className="mt-3 text-sm text-gray-600">
              Loading GIG details...
            </p>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {selectedGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-gray-200 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  GIG Details
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {selectedGig.title || "Untitled GIG"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  GIG ID: #{selectedGig.id}
                </p>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={selectedGig.status} />
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  {selectedGig.gig_type || "GIG"}
                </span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  {selectedGig.work_mode || "Work mode not specified"}
                </span>
              </div>

              <section>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Campaign Information
                </h3>

                <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                  <InfoItem
                    icon={Building2}
                    label="Brand"
                    value={getBrandName(selectedGig)}
                  />
                  <InfoItem
                    icon={FileText}
                    label="Category"
                    value={getCategoryName(selectedGig)}
                  />
                  <InfoItem
                    icon={Users}
                    label="Required Students"
                    value={
                      selectedGig.required_students ??
                      selectedGig.student_limit ??
                      "Not specified"
                    }
                  />
                  <InfoItem
                    icon={Wallet}
                    label="Budget / Compensation"
                    value={getBudget(selectedGig)}
                  />
                  <InfoItem
                    icon={CalendarDays}
                    label="Application Deadline"
                    value={formatDate(selectedGig.deadline)}
                  />
                  <InfoItem
                    icon={CalendarDays}
                    label="Created At"
                    value={formatDate(selectedGig.created_at)}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-gray-900">
                  Description
                </h3>
                <div className="whitespace-pre-wrap rounded-xl border border-gray-200 p-4 text-sm leading-7 text-gray-700">
                  {selectedGig.description || "No description provided."}
                </div>
              </section>

              {Array.isArray(selectedGig.deliverables_list) &&
                selectedGig.deliverables_list.length > 0 && (
                  <section>
                    <h3 className="mb-3 font-semibold text-gray-900">
                      Deliverables
                    </h3>

                    <div className="space-y-2">
                      {selectedGig.deliverables_list.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="rounded-lg border border-gray-200 p-3 text-sm text-gray-700"
                        >
                          <p className="font-medium">
                            {item.title || item.name || `Deliverable ${index + 1}`}
                          </p>
                          {item.description && (
                            <p className="mt-1 text-gray-500">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              {/* Moderation actions */}
              <section className="border-t border-gray-200 pt-5">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Admin Actions
                </h3>

                {canStartReview && (
                  <button
                    disabled={actionLoading}
                    onClick={() => performAction("start-review")}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Eye size={16} />
                    Start Review
                  </button>
                )}

                {canModerate && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={actionLoading}
                        onClick={() => performAction("approve")}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Approve
                      </button>

                      <button
                        disabled={actionLoading}
                        onClick={() => setNoteAction("request-changes")}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                      >
                        <AlertCircle size={16} />
                        Request Changes
                      </button>

                      <button
                        disabled={actionLoading}
                        onClick={() => setNoteAction("reject")}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>

                    {noteAction && (
                      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          {noteAction === "reject"
                            ? "Rejection Reason"
                            : "Required Changes"}
                        </label>

                        <textarea
                          rows={3}
                          value={reviewNote}
                          onChange={(e) => setReviewNote(e.target.value)}
                          placeholder="Write a clear explanation for the brand..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />

                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={() => handleNoteAction(noteAction)}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            Confirm
                          </button>

                          <button
                            onClick={() => {
                              setNoteAction("");
                              setReviewNote("");
                            }}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {canPublish && (
                  <button
                    disabled={actionLoading}
                    onClick={() => performAction("publish")}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    <PlayCircle size={16} />
                    Publish GIG
                  </button>
                )}

                {canPause && (
                  <div className="space-y-3">
                    <button
                      disabled={actionLoading}
                      onClick={() => setNoteAction("pause")}
                      className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      <PauseCircle size={16} />
                      Pause GIG
                    </button>

                    {noteAction === "pause" && (
                      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Pause Reason
                        </label>

                        <textarea
                          rows={3}
                          value={reviewNote}
                          onChange={(e) => setReviewNote(e.target.value)}
                          placeholder="Explain why this GIG is being paused..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />

                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={() => handleNoteAction("pause")}
                            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                          >
                            Confirm Pause
                          </button>

                          <button
                            onClick={() => {
                              setNoteAction("");
                              setReviewNote("");
                            }}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!canStartReview &&
                  !canModerate &&
                  !canPublish &&
                  !canPause && (
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                      No moderation action is currently available for this GIG status.
                    </p>
                  )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-white p-2 text-gray-500 shadow-sm">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}
