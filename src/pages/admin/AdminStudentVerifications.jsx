
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  ShieldCheck,
  AlertCircle,
  X,
  User,
  GraduationCap,
  Calendar,
  Mail,
  Phone,
  ExternalLink,
  Loader2,
} from "lucide-react";

import api from "../../api/axios";

const BACKEND_ORIGIN = "http://127.0.0.1:8000";

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${BACKEND_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
};

const statusConfig = {
  PENDING: {
    label: "Pending",
    color: "bg-amber-100 text-amber-700",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "bg-blue-100 text-blue-700",
  },
  APPROVED: {
    label: "Approved",
    color: "bg-green-100 text-green-700",
  },
  REJECTED: {
    label: "Rejected",
    color: "bg-red-100 text-red-700",
  },
  RESUBMIT_REQUIRED: {
    label: "Resubmission Required",
    color: "bg-orange-100 text-orange-700",
  },
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-gray-600">
      <Icon size={19} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value || "Not provided"}
      </p>
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || {
    label: status || "Unknown",
    color: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.color}`}
    >
      {config.label}
    </span>
  );
};

const SummaryCard = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">
          {value ?? 0}
        </h3>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

export default function AdminStudentVerifications() {
  const [verifications, setVerifications] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedVerification, setSelectedVerification] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [reviewNote, setReviewNote] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchVerifications = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = {};

        if (statusFilter !== "ALL") {
          params.status = statusFilter;
        }

        if (search.trim()) {
          params.search = search.trim();
        }

        const response = await api.get(
          "/student/admin/verifications/",
          { params }
        );

        const result = response.data;

        setVerifications(result.data || []);
        setStatusCounts(result.status_counts || {});
        setPage(1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load student verification requests."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, statusFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVerifications();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchVerifications]);

  const openDetails = async (verificationId) => {
    try {
      setDetailLoading(true);
      setReviewError("");
      setReviewNote("");
      setSelectedVerification(null);

      const response = await api.get(
        `/student/admin/verifications/${verificationId}/`
      );

      setSelectedVerification(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load verification details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    if (reviewing) return;

    setSelectedVerification(null);
    setReviewNote("");
    setReviewError("");
  };

  const handleReview = async (decision) => {
    if (!selectedVerification) return;

    if (
      ["REJECT", "RESUBMIT_REQUIRED"].includes(decision) &&
      !reviewNote.trim()
    ) {
      setReviewError(
        "Please provide a reason before rejecting or requesting resubmission."
      );
      return;
    }

    const confirmationMessages = {
      UNDER_REVIEW: "Move this verification request to Under Review?",
      APPROVE: "Are you sure you want to approve this student?",
      REJECT: "Are you sure you want to reject this verification?",
      RESUBMIT_REQUIRED:
        "Request the student to submit their information again?",
    };

    if (!window.confirm(confirmationMessages[decision])) return;

    try {
      setReviewing(true);
      setReviewError("");
      setSuccessMessage("");

      const response = await api.post(
        `/student/admin/verifications/${selectedVerification.id}/review/`,
        {
          decision,
          review_note: reviewNote.trim(),
        }
      );

      const updatedVerification = response.data.data;

      setSelectedVerification(updatedVerification);
      setReviewNote("");

      setSuccessMessage(
        response.data.message || "Verification reviewed successfully."
      );

      await fetchVerifications(true);
    } catch (err) {
      const errorData = err.response?.data;

      setReviewError(
        errorData?.message ||
          errorData?.review_note?.[0] ||
          errorData?.detail ||
          "Unable to process this verification."
      );
    } finally {
      setReviewing(false);
    }
  };

  const filteredVerifications = useMemo(() => {
    return verifications;
  }, [verifications]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredVerifications.length / pageSize)
  );

  const paginatedVerifications = filteredVerifications.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const getCount = (status) => statusCounts?.[status] || 0;

  const canReview = (status) =>
    ["PENDING", "UNDER_REVIEW", "RESUBMIT_REQUIRED"].includes(status);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <ShieldCheck size={17} />
            Admin Portal
            <span>/</span>
            Verification Management
          </div>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
            University Verification
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review and manage student university verification requests.
          </p>
        </div>

        <button
          onClick={() => fetchVerifications(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {successMessage}
          <button
            onClick={() => setSuccessMessage("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title="Pending"
          value={getCount("PENDING")}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />

        <SummaryCard
          title="Under Review"
          value={getCount("UNDER_REVIEW")}
          icon={Eye}
          color="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          title="Approved"
          value={getCount("APPROVED")}
          icon={CheckCircle}
          color="bg-green-50 text-green-600"
        />

        <SummaryCard
          title="Rejected"
          value={getCount("REJECTED")}
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />

        <SummaryCard
          title="Resubmission"
          value={getCount("RESUBMIT_REQUIRED")}
          icon={AlertCircle}
          color="bg-orange-50 text-orange-600"
        />
      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, email, university, department..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Verification Requests</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="RESUBMIT_REQUIRED">
              Resubmission Required
            </option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="font-bold text-gray-900">
              Verification Requests
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredVerifications.length} request(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-500">
            <Loader2 className="animate-spin" size={22} />
            Loading verification requests...
          </div>
        ) : paginatedVerifications.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <FileText size={42} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No verification requests found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">University</th>
                    <th className="px-5 py-4">Verification Method</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedVerifications.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {item.student_name || "Unknown Student"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.student_email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-800">
                          {item.university_name || "Not provided"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.department || "No department"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm text-gray-700">
                          {item.method?.replaceAll("_", " ") || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(item.submitted_at)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openDetails(item.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          <Eye size={16} />
                          Review Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={page === totalPages}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {(selectedVerification || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Verification Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Review the submitted student information.
                </p>
              </div>

              <button
                onClick={closeDetails}
                disabled={reviewing}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                <Loader2 size={22} className="animate-spin" />
                Loading details...
              </div>
            ) : selectedVerification ? (
              <div className="space-y-6 overflow-y-auto p-5">
                {/* Student */}
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <User size={19} className="text-indigo-600" />
                    <h3 className="font-bold text-gray-900">
                      Student Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <InfoItem
                      icon={User}
                      label="Full Name"
                      value={selectedVerification.student_name}
                    />
                    <InfoItem
                      icon={Mail}
                      label="Email Address"
                      value={selectedVerification.student_email}
                    />
                    <InfoItem
                      icon={Phone}
                      label="Phone Number"
                      value={selectedVerification.student_phone}
                    />
                    <InfoItem
                      icon={Calendar}
                      label="Graduation Year"
                      value={selectedVerification.graduation_year}
                    />
                  </div>
                </div>

                {/* Education */}
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <GraduationCap size={20} className="text-indigo-600" />
                    <h3 className="font-bold text-gray-900">
                      University Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <InfoItem
                      icon={GraduationCap}
                      label="University"
                      value={selectedVerification.university_name}
                    />
                    <InfoItem
                      icon={FileText}
                      label="Department"
                      value={selectedVerification.department}
                    />
                    <InfoItem
                      icon={ShieldCheck}
                      label="University Student ID"
                      value={selectedVerification.university_student_id}
                    />
                    <InfoItem
                      icon={Mail}
                      label="University Email"
                      value={selectedVerification.university_email}
                    />
                  </div>
                </div>

                {/* Verification Document */}
                <div>
                  <h3 className="mb-3 font-bold text-gray-900">
                    Verification Document
                  </h3>

                  {selectedVerification.document ? (
                    <a
                      href={getMediaUrl(selectedVerification.document)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <span className="flex items-center gap-2">
                        <FileText size={20} />
                        View Submitted Document
                      </span>
                      <ExternalLink size={17} />
                    </a>
                  ) : (
                    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                      No document was uploaded.
                    </p>
                  )}
                </div>

                {/* Review Information */}
                <div className="rounded-xl border border-gray-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-gray-900">
                      Review Information
                    </h3>
                    <StatusBadge status={selectedVerification.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <InfoItem
                      icon={Calendar}
                      label="Submitted At"
                      value={formatDate(selectedVerification.submitted_at)}
                    />
                    <InfoItem
                      icon={User}
                      label="Reviewed By"
                      value={selectedVerification.reviewed_by_email}
                    />
                    <InfoItem
                      icon={Clock}
                      label="Reviewed At"
                      value={formatDate(selectedVerification.reviewed_at)}
                    />
                  </div>

                  {selectedVerification.rejection_reason && (
                    <div className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3">
                      <p className="text-xs font-semibold text-red-700">
                        Review Note / Rejection Reason
                      </p>
                      <p className="mt-1 text-sm text-red-800">
                        {selectedVerification.rejection_reason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Review Actions */}
                {canReview(selectedVerification.status) && (
                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        Review Decision
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Add a reason when rejecting or requesting resubmission.
                      </p>
                    </div>

                    <textarea
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      rows={3}
                      placeholder="Write review note or rejection reason..."
                      className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    {reviewError && (
                      <p className="text-sm text-red-600">
                        {reviewError}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {selectedVerification.status !== "UNDER_REVIEW" && (
                        <button
                          onClick={() => handleReview("UNDER_REVIEW")}
                          disabled={reviewing}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <Clock size={16} />
                          Mark Under Review
                        </button>
                      )}

                      <button
                        onClick={() => handleReview("APPROVE")}
                        disabled={reviewing}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Approve
                      </button>

                      <button
                        onClick={() => handleReview("RESUBMIT_REQUIRED")}
                        disabled={reviewing}
                        className="inline-flex items-center gap-2 rounded-lg border border-orange-200 px-4 py-2.5 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
                      >
                        <AlertCircle size={16} />
                        Request Resubmission
                      </button>

                      <button
                        onClick={() => handleReview("REJECT")}
                        disabled={reviewing}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>

                    {reviewing && (
                      <p className="flex items-center gap-2 text-sm text-gray-500">
                        <Loader2 size={16} className="animate-spin" />
                        Processing review...
                      </p>
                    )}
                  </div>
                )}

                {!canReview(selectedVerification.status) && (
                  <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                    This verification request has already been reviewed.
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

