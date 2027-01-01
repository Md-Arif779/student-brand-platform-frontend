
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Paperclip,
  LoaderCircle,
  AlertCircle,
  X,
} from "lucide-react";
import api from "../../api/axios";

const STATUS_STYLES = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-indigo-100 text-indigo-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  REVISION_REQUIRED: "bg-orange-100 text-orange-700",
};

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StudentSubmissionHistory() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/submissions/");
      setSubmissions(response.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to load submission history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filtered = submissions.filter((item) => {
    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;

    const query = search.toLowerCase();

    const matchesSearch =
      (item.contract_number || "").toLowerCase().includes(query) ||
      (item.description || "").toLowerCase().includes(query) ||
      String(item.version_number || "").includes(query);

    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: submissions.length,
    approved: submissions.filter((s) => s.status === "APPROVED").length,
    revision: submissions.filter(
      (s) => s.status === "REVISION_REQUIRED"
    ).length,
    rejected: submissions.filter((s) => s.status === "REJECTED").length,
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Submission History
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review your previous work submissions and brand feedback.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh History
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Records", value: stats.total, icon: FileText },
            { label: "Approved", value: stats.approved, icon: CheckCircle },
            { label: "Revision Required", value: stats.revision, icon: Clock },
            { label: "Rejected", value: stats.rejected, icon: XCircle },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <Icon size={20} className="text-gray-400" />
                </div>
                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contract, version or description..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-lime-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-lime-400"
          >
            <option value="ALL">All Statuses</option>
            {Object.keys(STATUS_STYLES).map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle className="h-9 w-9 animate-spin text-lime-600" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
            <p className="mt-3 text-sm text-red-700">{error}</p>
            <button
              onClick={fetchHistory}
              className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-700"
            >
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Submission History
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Your previous submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="font-bold text-gray-900">
                Submission Records ({filtered.length})
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-bold text-gray-900">
                        {item.contract_number || `Contract #${item.contract}`}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          STATUS_STYLES[item.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {(item.status || "UNKNOWN").replaceAll("_", " ")}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {item.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                      <span>Version #{item.version_number}</span>
                      <span>{formatDate(item.submitted_at)}</span>
                      <span className="inline-flex items-center gap-1">
                        <Paperclip size={13} />
                        {item.attachments?.length || 0} files
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelected(item)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-white"
                  >
                    <Eye size={16} />
                    View Record
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Record Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Submission Record
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {selected.contract_number}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                    STATUS_STYLES[selected.status] ||
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {selected.status?.replaceAll("_", " ")}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500">Version Number</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selected.version_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Work Description</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {selected.description}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Attachments</p>

                {selected.attachments?.length ? (
                  <div className="mt-2 space-y-2">
                    {selected.attachments.map((file) => (
                      <a
                        key={file.id}
                        href={file.file}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-sm text-blue-600 hover:bg-blue-50"
                      >
                        <Paperclip size={16} />
                        <span className="break-all">
                          {file.file_name || "View attachment"}
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    No attachments.
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-bold text-blue-800">
                  Brand Feedback
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-blue-700">
                  {selected.review_note || "No feedback available yet."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                <div>
                  <p className="text-xs text-gray-500">Submitted At</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDate(selected.submitted_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Reviewed At</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDate(selected.reviewed_at)}
                  </p>
                </div>
              </div>

              {selected.reviewed_by_name && (
                <div>
                  <p className="text-xs text-gray-500">Reviewed By</p>
                  <p className="mt-1 text-sm text-gray-800">
                    {selected.reviewed_by_name}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentSubmissionHistory;
