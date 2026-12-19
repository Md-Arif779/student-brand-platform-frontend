
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Briefcase,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  UserCheck,
  Loader2,
} from "lucide-react";
import api from "../../api/axios";

const STATUS_OPTIONS = [
  "ALL",
  "PENDING",
  "SHORTLISTED",
  "ELIGIBILITY_COMPLETED",
  "HIRED",
  "HIRING_REJECTED",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
];

const statusStyles = {
  PENDING: "bg-amber-100 text-amber-700",
  SHORTLISTED: "bg-blue-100 text-blue-700",
  ELIGIBILITY_COMPLETED: "bg-indigo-100 text-indigo-700",
  HIRED: "bg-green-100 text-green-700",
  HIRING_REJECTED: "bg-red-100 text-red-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  WITHDRAWN: "bg-gray-100 text-gray-600",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) =>
    c.toUpperCase()
  );

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleString();
};

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [decisionNote, setDecisionNote] = useState("");
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState("");

  const fetchApplications = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/admin/applications/");
      const result = response.data?.data;

      setApplications(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load applications. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        application.status === statusFilter;

      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        String(application.id || "").includes(searchValue) ||
        String(application.gig_title || "").toLowerCase().includes(searchValue) ||
        String(application.student_email || "").toLowerCase().includes(searchValue) ||
        String(application.student_phone || "").toLowerCase().includes(searchValue) ||
        String(application.student_name || "").toLowerCase().includes(searchValue);

      return matchesStatus && matchesSearch;
    });
  }, [applications, search, statusFilter]);

  const counts = useMemo(() => ({
    total: applications.length,
    pending: applications.filter((a) => a.status === "PENDING").length,
    shortlisted: applications.filter((a) => a.status === "SHORTLISTED").length,
    eligible: applications.filter((a) => a.status === "ELIGIBILITY_COMPLETED").length,
    hired: applications.filter((a) => a.status === "HIRED").length,
    rejected: applications.filter((a) =>
      ["HIRING_REJECTED", "REJECTED"].includes(a.status)
    ).length,
  }), [applications]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / pageSize)
  );

  const paginatedApplications = filteredApplications.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const openDetails = async (applicationId) => {
    setSelectedApplication(null);
    setDetailsLoading(true);
    setDecisionNote("");
    setDecisionError("");

    try {
      const response = await api.get(
        `/admin/applications/${applicationId}/`
      );
      setSelectedApplication(response.data?.data || null);
    } catch (err) {
      setDecisionError(
        err.response?.data?.message ||
          "Unable to load application details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const submitDecision = async (decision) => {
    if (!selectedApplication) return;

    if (decision === "REJECT" && !decisionNote.trim()) {
      setDecisionError("A rejection note is required.");
      return;
    }

    const confirmed = window.confirm(
      decision === "HIRE"
        ? "Are you sure you want to hire this applicant? A contract will be created."
        : "Are you sure you want to reject this applicant?"
    );

    if (!confirmed) return;

    try {
      setDecisionLoading(true);
      setDecisionError("");

      const response = await api.post(
        `/admin/applications/${selectedApplication.id}/hiring-decision/`,
        {
          decision,
          note: decisionNote.trim(),
        }
      );

      setSelectedApplication(response.data?.data || selectedApplication);
      setDecisionNote("");

      await fetchApplications(true);
    } catch (err) {
      setDecisionError(
        err.response?.data?.message ||
          "Unable to process the hiring decision."
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  const closeDetails = () => {
    if (decisionLoading) return;
    setSelectedApplication(null);
    setDecisionError("");
    setDecisionNote("");
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-2">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Applications Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review student applications and manage final hiring decisions.
          </p>
        </div>

        <button
          onClick={() => fetchApplications(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard title="Total Applications" value={counts.total} icon={Users} color="bg-blue-50 text-blue-600" />
        <StatCard title="Pending" value={counts.pending} icon={Clock} color="bg-amber-50 text-amber-600" />
        <StatCard title="Shortlisted" value={counts.shortlisted} icon={UserCheck} color="bg-indigo-50 text-indigo-600" />
        <StatCard title="Eligibility Completed" value={counts.eligible} icon={CheckCircle} color="bg-purple-50 text-purple-600" />
        <StatCard title="Hired" value={counts.hired} icon={Briefcase} color="bg-green-50 text-green-600" />
        <StatCard title="Rejected" value={counts.rejected} icon={XCircle} color="bg-red-50 text-red-600" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, email, phone, GIG or application ID..."
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === "ALL" ? "All Statuses" : formatStatus(status)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => fetchApplications()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              Try Again
            </button>
          </div>
        ) : paginatedApplications.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            No applications found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left px-5 py-4">Application</th>
                    <th className="text-left px-5 py-4">Student</th>
                    <th className="text-left px-5 py-4">GIG</th>
                    <th className="text-left px-5 py-4">Applied At</th>
                    <th className="text-left px-5 py-4">Status</th>
                    <th className="text-center px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedApplications.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        #{application.id}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {application.student_name || "Student"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {application.student_email || "N/A"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">
                        <p>{application.gig_title || "N/A"}</p>
                        <p className="text-xs text-gray-500">
                          GIG #{application.gig}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(application.applied_at)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[application.status] || "bg-gray-100 text-gray-600"}`}>
                          {formatStatus(application.status)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openDetails(application.id)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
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

            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Showing {filteredApplications.length === 0 ? 0 : (page - 1) * pageSize + 1}
                {" - "}
                {Math.min(page * pageSize, filteredApplications.length)}
                {" of "}
                {filteredApplications.length}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-2 border rounded-lg disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-3 py-2 text-sm">
                  {page} / {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-2 border rounded-lg disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {(selectedApplication || detailsLoading) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold text-gray-900">
                Application Details
              </h2>
              <button
                onClick={closeDetails}
                disabled={decisionLoading}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-16 flex justify-center">
                <Loader2 className="animate-spin text-blue-600" size={30} />
              </div>
            ) : selectedApplication && (
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Application ID</p>
                    <p className="font-semibold">#{selectedApplication.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <span className={`inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[selectedApplication.status] || "bg-gray-100 text-gray-600"}`}>
                      {formatStatus(selectedApplication.status)}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Student</p>
                    <p className="font-semibold">
                      {selectedApplication.student_name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Student Email</p>
                    <p className="font-medium break-all">
                      {selectedApplication.student_email || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">GIG</p>
                    <p className="font-semibold">
                      {selectedApplication.gig_title || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Applied At</p>
                    <p className="font-medium">
                      {formatDate(selectedApplication.applied_at)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Cover Letter
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap">
                    {selectedApplication.cover_letter || "No cover letter provided."}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Brand Eligibility Note
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap">
                    {selectedApplication.brand_note || "No eligibility note provided."}
                  </div>
                </div>

                {selectedApplication.hiring_note && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      Admin Hiring Note
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap">
                      {selectedApplication.hiring_note}
                    </div>
                  </div>
                )}

                {decisionError && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                    {decisionError}
                  </div>
                )}

                {selectedApplication.status === "ELIGIBILITY_COMPLETED" && (
                  <div className="border-t pt-5 space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Admin Decision Note
                      </label>
                      <textarea
                        rows={3}
                        value={decisionNote}
                        onChange={(e) => setDecisionNote(e.target.value)}
                        placeholder="Write a note. Required when rejecting..."
                        className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex flex-wrap justify-end gap-3">
                      <button
                        onClick={() => submitDecision("REJECT")}
                        disabled={decisionLoading}
                        className="px-4 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {decisionLoading ? "Processing..." : "Reject Applicant"}
                      </button>
                      <button
                        onClick={() => submitDecision("HIRE")}
                        disabled={decisionLoading}
                        className="px-4 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {decisionLoading ? "Processing..." : "Hire Applicant"}
                      </button>
                    </div>
                  </div>
                )}

                {selectedApplication.status === "HIRED" && (
                  <div className="p-4 rounded-lg bg-green-50 text-green-800 text-sm">
                    This applicant has been hired. A contract is created through the backend hiring service.
                  </div>
                )}

                {selectedApplication.status === "HIRING_REJECTED" && (
                  <div className="p-4 rounded-lg bg-red-50 text-red-800 text-sm">
                    This applicant has been rejected by Admin.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
