
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  Eye,
  X,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Download,
  Paperclip,
  User,
  Calendar,
} from "lucide-react";

import api from "../../api/axios";

const PAGE_SIZE = 10;

const BACKEND_ORIGIN = "http://127.0.0.1:8000";

const statusStyles = {
  SUBMITTED: "bg-blue-100 text-blue-700",
  REVISION_REQUESTED: "bg-orange-100 text-orange-700",
  APPROVED: "bg-green-100 text-green-700",
};

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${BACKEND_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.detail ||
  "Something went wrong. Please try again.";

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
      </div>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      statusStyles[status] || "bg-gray-100 text-gray-700"
    }`}
  >
    {(status || "UNKNOWN").replaceAll("_", " ")}
  </span>
);

const AdminSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchSubmissions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/submissions/", {
        params: {
          status: statusFilter,
          search: search.trim(),
        },
      });

      const data = response?.data?.data;

      setSubmissions(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmissions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const summary = useMemo(() => ({
    total: submissions.length,
    submitted: submissions.filter(
      (item) => item.status === "SUBMITTED"
    ).length,
    revision: submissions.filter(
      (item) => item.status === "REVISION_REQUESTED"
    ).length,
    approved: submissions.filter(
      (item) => item.status === "APPROVED"
    ).length,
  }), [submissions]);

  const totalPages = Math.max(
    1,
    Math.ceil(submissions.length / PAGE_SIZE)
  );

  const paginatedSubmissions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return submissions.slice(start, start + PAGE_SIZE);
  }, [submissions, currentPage]);

  const openDetails = async (submissionId) => {
    try {
      setSelectedSubmission(null);
      setDetailError("");
      setDetailLoading(true);

      const response = await api.get(`/submissions/${submissionId}/`);

      setSelectedSubmission(response?.data?.data || null);
    } catch (err) {
      setDetailError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedSubmission(null);
    setDetailError("");
  };

  const renderInfo = (label, value) => (
    <div className="rounded-lg bg-gray-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-gray-900">
        {value || "—"}
      </p>
    </div>
  );

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
            <FileText size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Work Submissions
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Monitor student submissions across the platform.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchSubmissions(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Submissions"
          value={summary.total}
          icon={FileText}
          color="bg-indigo-100 text-indigo-700"
        />

        <StatCard
          title="Submitted"
          value={summary.submitted}
          icon={Clock}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Revision Requested"
          value={summary.revision}
          icon={AlertCircle}
          color="bg-orange-100 text-orange-700"
        />

        <StatCard
          title="Approved"
          value={summary.approved}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search contract, student email or description..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="REVISION_REQUESTED">Revision Requested</option>
            <option value="APPROVED">Approved</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => fetchSubmissions()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            All Work Submissions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {submissions.length} submission(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
            <Loader2 size={22} className="animate-spin" />
            Loading submissions...
          </div>
        ) : submissions.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <FileText size={42} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No submissions found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Student work submissions will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Submission</th>
                    <th className="px-5 py-4">Contract</th>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Version</th>
                    <th className="px-5 py-4">Submitted At</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedSubmissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          Submission #{submission.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {submission.contract_number || `#${submission.contract}`}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {submission.submitted_by_name || "—"}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        V{submission.version_number}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(submission.submitted_at)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={submission.status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => openDetails(submission.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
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
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, submissions.length)} of{" "}
                {submissions.length}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-3 text-sm font-medium text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage >= totalPages}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      {(selectedSubmission || detailLoading || detailError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Submission Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Submission information and review history
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                <Loader2 size={22} className="animate-spin" />
                Loading details...
              </div>
            ) : detailError ? (
              <div className="p-8 text-center text-sm text-red-600">
                {detailError}
              </div>
            ) : selectedSubmission ? (
              <div className="space-y-6 p-5">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 rounded-xl bg-indigo-50 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      Submission
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-gray-900">
                      #{selectedSubmission.id}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Contract: {selectedSubmission.contract_number || `#${selectedSubmission.contract}`}
                    </p>
                  </div>

                  <StatusBadge status={selectedSubmission.status} />
                </div>

                {/* Information */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <User size={18} />
                    Submission Information
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {renderInfo("Student Email", selectedSubmission.submitted_by_name)}
                    {renderInfo("Student User ID", selectedSubmission.submitted_by)}
                    {renderInfo("Contract Number", selectedSubmission.contract_number)}
                    {renderInfo("Contract ID", selectedSubmission.contract)}
                    {renderInfo("Submission Version", `Version ${selectedSubmission.version_number}`)}
                    {renderInfo("Status", selectedSubmission.status?.replaceAll("_", " "))}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Work Description
                  </h3>

                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {selectedSubmission.description || "No description available."}
                    </p>
                  </div>
                </div>

                {/* Attachments */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <Paperclip size={18} />
                    Attachments ({selectedSubmission.attachments?.length || 0})
                  </h3>

                  {selectedSubmission.attachments?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedSubmission.attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <FileText size={20} className="shrink-0 text-indigo-600" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-gray-800">
                                {attachment.file_name || "Attachment"}
                              </p>
                              <p className="text-xs text-gray-500">
                                Uploaded: {formatDateTime(attachment.uploaded_at)}
                              </p>
                            </div>
                          </div>

                          {attachment.file && (
                            <a
                              href={getMediaUrl(attachment.file)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                            >
                              <Download size={15} />
                              Open
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      No attachments uploaded.
                    </p>
                  )}
                </div>

                {/* Review */}
                <div>
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Review Information
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {renderInfo("Reviewed By", selectedSubmission.reviewed_by_name)}
                    {renderInfo("Reviewed At", formatDateTime(selectedSubmission.reviewed_at))}
                  </div>

                  <div className="mt-3 rounded-xl border border-gray-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Review Note
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {selectedSubmission.review_note || "No review note available."}
                    </p>
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <Calendar size={18} />
                    Timeline
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {renderInfo("Submitted At", formatDateTime(selectedSubmission.submitted_at))}
                    {renderInfo("Created At", formatDateTime(selectedSubmission.created_at))}
                    {renderInfo("Last Updated", formatDateTime(selectedSubmission.updated_at))}
                  </div>
                </div>

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                  This is a read-only Admin view. Submission review and approval
                  are handled by the assigned Brand.
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSubmissions;
