
import { useCallback, useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  X,
  Paperclip,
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

function getStatusIcon(status) {
  if (status === "APPROVED") return CheckCircle;
  if (status === "REJECTED") return XCircle;
  if (status === "UNDER_REVIEW") return Eye;
  return Clock;
}

function StudentWorkSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const [contractId, setContractId] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [submissionResponse, contractResponse] = await Promise.all([
        api.get("/submissions/"),
        api.get("/contracts/"),
      ]);

      setSubmissions(submissionResponse.data?.data || []);
      setContracts(contractResponse.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to load work submissions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredSubmissions = submissions.filter((item) => {
    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.contract_number || "").toLowerCase().includes(searchText) ||
      (item.description || "").toLowerCase().includes(searchText) ||
      (item.status || "").toLowerCase().includes(searchText);

    return matchesStatus && matchesSearch;
  });

  const resetForm = () => {
    setContractId("");
    setDescription("");
    setFiles([]);
    setFormError("");
    setSuccessMessage("");
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const oversizedFile = selectedFiles.find(
      (file) => file.size > 10 * 1024 * 1024
    );

    if (oversizedFile) {
      setFormError(`${oversizedFile.name} exceeds the 10 MB limit.`);
      event.target.value = "";
      return;
    }

    setFormError("");
    setFiles(selectedFiles);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!contractId) {
      setFormError("Please select a contract.");
      return;
    }

    if (!description.trim()) {
      setFormError("Please enter your work description.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      setSuccessMessage("");

      const formData = new FormData();
      formData.append("description", description.trim());

      files.forEach((file) => {
        formData.append("files", file);
      });

      await api.post(
        `/submissions/contracts/${contractId}/`,
        formData
      );

      setSuccessMessage("Your work submission was submitted successfully.");

      resetForm();
      setShowForm(false);

      await fetchData();
    } catch (err) {
      const data = err.response?.data;

      setFormError(
        data?.message ||
        data?.detail ||
        data?.error ||
        (typeof data === "object" ? JSON.stringify(data) : null) ||
        "Failed to submit your work. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stats = {
    total: submissions.length,
    pending: submissions.filter((item) =>
      ["PENDING", "SUBMITTED", "UNDER_REVIEW"].includes(item.status)
    ).length,
    approved: submissions.filter(
      (item) => item.status === "APPROVED"
    ).length,
    rejected: submissions.filter(
      (item) => item.status === "REJECTED"
    ).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Work Submissions
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Submit your completed work and track brand feedback.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-gray-900 transition hover:bg-lime-300"
          >
            <Upload size={18} />
            Submit New Work
          </button>
        </div>

        {/* Success */}
        {successMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={19} />
            {successMessage}
            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Submissions", value: stats.total, icon: FileText },
            { label: "Pending Review", value: stats.pending, icon: Clock },
            { label: "Approved", value: stats.approved, icon: CheckCircle },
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
              placeholder="Search contract or description..."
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

          <button
            onClick={fetchData}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle className="h-9 w-9 animate-spin text-lime-600" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
            <p className="mt-3 text-sm text-red-700">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Work Submissions Found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Your submitted work will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((item) => {
              const StatusIcon = getStatusIcon(item.status);

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-bold text-gray-900">
                          {item.contract_number || `Contract #${item.contract}`}
                        </h3>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                            STATUS_STYLES[item.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          <StatusIcon size={13} />
                          {(item.status || "UNKNOWN").replaceAll("_", " ")}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
                        <span>
                          Version: {item.version_number ?? "—"}
                        </span>
                        <span>
                          Submitted: {formatDate(item.submitted_at)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Paperclip size={13} />
                          {item.attachments?.length || 0} attachments
                        </span>
                      </div>

                      {item.review_note && (
                        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                          <p className="text-xs font-bold text-blue-800">
                            Brand Review Note
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-blue-700">
                            {item.review_note}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-start">
                      <button
                        onClick={() => setSelectedSubmission(item)}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Submission Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Submit Your Work
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Select your contract and upload your completed work.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select Contract *
                </label>

                <select
                  value={contractId}
                  onChange={(e) => setContractId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-lime-400"
                >
                  <option value="">Choose a contract</option>

                  {contracts.map((contract) => (
                    <option key={contract.id} value={contract.id}>
                      {contract.contract_number} - {contract.title}
                    </option>
                  ))}
                </select>

                {contracts.length === 0 && (
                  <p className="mt-2 text-xs text-orange-600">
                    No contracts found. You need a contract before submitting work.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Work Description *
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={5}
                  placeholder="Describe your completed work, progress, and any important details..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-lime-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attachments
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-7 text-center transition hover:border-lime-400">
                  <Upload size={28} className="text-gray-400" />
                  <p className="mt-3 text-sm font-semibold text-gray-700">
                    Click to upload files
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum 10 MB per file
                  </p>

                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                      >
                        <span className="truncate text-gray-700">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((current) =>
                              current.filter((_, i) => i !== index)
                            )
                          }
                          className="ml-3 text-red-500"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || contracts.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-gray-900 hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {submitting ? "Submitting..." : "Submit Work"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Submission Details
              </h2>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs text-gray-500">Contract</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedSubmission.contract_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Version</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedSubmission.version_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {selectedSubmission.description}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Attachments</p>

                {selectedSubmission.attachments?.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {selectedSubmission.attachments.map((file) => (
                      <a
                        key={file.id}
                        href={file.file}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-sm font-medium text-blue-600 hover:bg-blue-50"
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

              <div>
                <p className="text-xs text-gray-500">Brand Review Note</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                  {selectedSubmission.review_note || "No review note yet."}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Submitted At</p>
                <p className="mt-1 text-sm text-gray-800">
                  {formatDate(selectedSubmission.submitted_at)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Reviewed At</p>
                <p className="mt-1 text-sm text-gray-800">
                  {formatDate(selectedSubmission.reviewed_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentWorkSubmissions;
