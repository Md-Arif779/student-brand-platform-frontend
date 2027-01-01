
import { useEffect, useMemo, useState } from "react";
import {
  MessageSquareText,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileText,
  Eye,
  X,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";

const getStatusStyle = (status) => {
  const value = (status || "").toUpperCase();

  if (["APPROVED", "ACCEPTED", "COMPLETED"].includes(value)) {
    return "bg-green-100 text-green-700";
  }

  if (["REJECTED", "CHANGES_REQUIRED"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  return "bg-amber-100 text-amber-700";
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const StudentMyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedReview, setSelectedReview] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/submissions/");
      const payload = response.data;

      const submissions = Array.isArray(payload)
        ? payload
        : payload?.data || [];

      const reviewedSubmissions = submissions.filter(
        (item) =>
          item.reviewed_at ||
          item.reviewed_by ||
          item.review_note?.trim()
      );

      setReviews(reviewedSubmissions);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your reviews. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const searchText = [
        review.contract_number,
        review.description,
        review.review_note,
        review.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (review.status || "").toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, statusFilter]);

  const approvedCount = reviews.filter((item) =>
    ["APPROVED", "ACCEPTED", "COMPLETED"].includes(
      (item.status || "").toUpperCase()
    )
  ).length;

  const rejectedCount = reviews.filter((item) =>
    ["REJECTED", "CHANGES_REQUIRED"].includes(
      (item.status || "").toUpperCase()
    )
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              MY WORK
            </p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              My Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View feedback and review decisions on your work submissions.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Reviews"
            value={reviews.length}
            icon={<MessageSquareText size={21} />}
            color="indigo"
          />

          <StatCard
            title="Approved"
            value={approvedCount}
            icon={<CheckCircle2 size={21} />}
            color="green"
          />

          <StatCard
            title="Needs Attention"
            value={rejectedCount}
            icon={<XCircle size={21} />}
            color="red"
          />
        </div>

        {/* Search and Filter */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contract, feedback or status..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="ALL">All statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CHANGES_REQUIRED">
                Changes Required
              </option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Reviews */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-indigo-600"
              size={30}
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading your reviews...
            </p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <MessageSquareText size={27} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              No reviews found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Reviews and feedback from brands will appear here after
              your work submissions have been reviewed.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FileText size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Contract #
                        {review.contract_number || review.contract}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Submission Version {review.version_number || 1}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Reviewed: {formatDate(review.reviewed_at)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                      review.status
                    )}`}
                  >
                    {(review.status || "REVIEWED").replaceAll("_", " ")}
                  </span>
                </div>

                {/* Feedback */}
                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Brand Feedback
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {review.review_note?.trim() ||
                      "No written feedback was provided."}
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Reviewer: {review.reviewed_by_name || "Brand"}
                  </p>

                  <button
                    onClick={() => setSelectedReview(review)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Review Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Contract #
                  {selectedReview.contract_number ||
                    selectedReview.contract}
                </p>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <DetailRow
                label="Submission Version"
                value={selectedReview.version_number || 1}
              />

              <DetailRow
                label="Status"
                value={(selectedReview.status || "REVIEWED").replaceAll("_", " ")}
              />

              <DetailRow
                label="Reviewer"
                value={selectedReview.reviewed_by_name || "Brand"}
              />

              <DetailRow
                label="Reviewed At"
                value={formatDate(selectedReview.reviewed_at)}
              />

              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Submission Description
                </p>

                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {selectedReview.description ||
                    "No description available."}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Brand Feedback
                </p>

                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-slate-700">
                  {selectedReview.review_note?.trim() ||
                    "No written feedback was provided."}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedReview(null)}
              className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-2.5 ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between">
    <span className="text-sm text-slate-500">{label}</span>
    <span className="text-sm font-semibold text-slate-800">
      {value}
    </span>
  </div>
);

export default StudentMyReviews;
