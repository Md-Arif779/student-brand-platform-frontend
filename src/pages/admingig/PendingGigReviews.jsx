
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Building2,
  CalendarDays,
} from "lucide-react";
import api from "../../api/axios";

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

const formatStatus = (status) =>
  (status || "UNKNOWN").replaceAll("_", " ");

const getBrandName = (gig) =>
  gig.brand_name ||
  gig.company_name ||
  gig.brand?.company_name ||
  "Brand information unavailable";

const getCategoryName = (gig) =>
  gig.category_name ||
  gig.category?.name ||
  "Uncategorized";

function StatusBadge({ status }) {
  const styles = {
    SUBMITTED: "bg-blue-100 text-blue-700",
    UNDER_REVIEW: "bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

export default function PendingGigReviews() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedGig, setSelectedGig] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [reviewNote, setReviewNote] = useState("");
  const [noteAction, setNoteAction] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPendingGigs = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/admin/gigs/");
      const data = response.data?.data;

      const allGigs = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      setGigs(
        allGigs.filter((gig) =>
          ["SUBMITTED", "UNDER_REVIEW"].includes(gig.status)
        )
      );
    } catch (err) {
      console.error("Pending GIG loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load pending GIG reviews."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingGigs();
  }, [fetchPendingGigs]);

  const filteredGigs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return gigs;

    return gigs.filter((gig) => {
      const brand = getBrandName(gig).toLowerCase();
      const category = getCategoryName(gig).toLowerCase();

      return (
        String(gig.id).includes(keyword) ||
        (gig.title || "").toLowerCase().includes(keyword) ||
        brand.includes(keyword) ||
        category.includes(keyword)
      );
    });
  }, [gigs, search]);

  const submittedCount = gigs.filter(
    (gig) => gig.status === "SUBMITTED"
  ).length;

  const reviewingCount = gigs.filter(
    (gig) => gig.status === "UNDER_REVIEW"
  ).length;

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      setSelectedGig(null);
      setReviewNote("");
      setNoteAction("");

      const response = await api.get(`/admin/gigs/${id}/`);
      setSelectedGig(response.data?.data || null);
    } catch (err) {
      console.error("GIG detail error:", err);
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

    const labels = {
      "start-review": "start reviewing this GIG",
      approve: "approve this GIG",
      reject: "reject this GIG",
      "request-changes": "request changes for this GIG",
    };

    if (!window.confirm(`Are you sure you want to ${labels[action]}?`)) {
      return;
    }

    try {
      setActionLoading(true);

      const response = await api.post(
        `/admin/gigs/${selectedGig.id}/moderate/${action}/`,
        ["reject", "request-changes"].includes(action)
          ? { note }
          : {}
      );

      const updatedGig = response.data?.data;

      if (updatedGig) {
        setSelectedGig(updatedGig);
      }

      setReviewNote("");
      setNoteAction("");

      await fetchPendingGigs(true);

      alert(
        response.data?.message ||
          "GIG moderation action completed successfully."
      );
    } catch (err) {
      console.error("GIG moderation error:", err);

      alert(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to complete moderation action."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const submitNoteAction = () => {
    if (!reviewNote.trim()) {
      alert("Please provide a reason.");
      return;
    }

    performAction(noteAction, reviewNote.trim());
  };

  const closeModal = () => {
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
            Pending GIG Review
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review submitted GIG campaigns and make moderation decisions.
          </p>
        </div>

        <button
          onClick={() => fetchPendingGigs(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Pending"
          value={gigs.length}
          icon={FileText}
          color="text-blue-600"
          bg="bg-blue-50"
        />

        <SummaryCard
          title="Awaiting Review"
          value={submittedCount}
          icon={Clock}
          color="text-amber-600"
          bg="bg-amber-50"
        />

        <SummaryCard
          title="Under Review"
          value={reviewingCount}
          icon={Eye}
          color="text-indigo-600"
          bg="bg-indigo-50"
        />
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by GIG title, ID, brand or category..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <p className="mt-3 text-sm text-gray-500">
          Showing {filteredGigs.length} pending GIGs
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw size={28} className="animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => fetchPendingGigs()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredGigs.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 text-center">
            <CheckCircle size={36} className="text-green-500" />
            <p className="font-semibold text-gray-800">
              No pending GIG reviews
            </p>
            <p className="text-sm text-gray-500">
              There are currently no submitted or under-review GIGs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">GIG</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredGigs.map((gig) => (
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

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(gig.submitted_at || gig.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={gig.status} />
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => openDetails(gig.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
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

      {/* Review modal */}
      {selectedGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-gray-200 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  GIG Review
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {selectedGig.title || "Untitled GIG"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  GIG ID: #{selectedGig.id}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <StatusBadge status={selectedGig.status} />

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
                  icon={CalendarDays}
                  label="Deadline"
                  value={formatDate(selectedGig.deadline)}
                />
                <InfoItem
                  icon={CalendarDays}
                  label="Created At"
                  value={formatDate(selectedGig.created_at)}
                />
              </div>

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
                    <h3 className="mb-2 font-semibold text-gray-900">
                      Deliverables
                    </h3>
                    <div className="space-y-2">
                      {selectedGig.deliverables_list.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="rounded-lg border border-gray-200 p-3 text-sm"
                        >
                          <p className="font-medium text-gray-800">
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

              <section className="border-t border-gray-200 pt-5">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Review Decision
                </h3>

                {selectedGig.status === "SUBMITTED" && (
                  <button
                    disabled={actionLoading}
                    onClick={() => performAction("start-review")}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Eye size={16} />
                    Start Review
                  </button>
                )}

                {selectedGig.status === "UNDER_REVIEW" && (
                  <>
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
                        onClick={() => {
                          setNoteAction("request-changes");
                          setReviewNote("");
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                      >
                        <AlertCircle size={16} />
                        Request Changes
                      </button>

                      <button
                        disabled={actionLoading}
                        onClick={() => {
                          setNoteAction("reject");
                          setReviewNote("");
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>

                    {noteAction && (
                      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          {noteAction === "reject"
                            ? "Rejection Reason"
                            : "Required Changes"}
                        </label>

                        <textarea
                          rows={4}
                          value={reviewNote}
                          onChange={(e) => setReviewNote(e.target.value)}
                          placeholder="Write a clear explanation for the brand..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />

                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={submitNoteAction}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            Confirm Decision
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
                  </>
                )}

                {selectedGig.status !== "SUBMITTED" &&
                  selectedGig.status !== "UNDER_REVIEW" && (
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                      This GIG is no longer awaiting moderation.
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

function SummaryCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${bg}`}>
          <Icon size={22} className={color} />
        </div>
      </div>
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
