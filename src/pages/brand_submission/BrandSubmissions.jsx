
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileCheck2,
  Clock,
  RotateCcw,
  CheckCircle2,
  Search,
  RefreshCw,
  Eye,
  AlertCircle,
  LoaderCircle,
  FileText,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
  Filter,
} from "lucide-react";

import api from "../../api/axios";

const statusConfig = {
  SUBMITTED: {
    label: "Submitted",
    className: "bg-blue-100 text-blue-700",
  },
  REVISION_REQUESTED: {
    label: "Revision Requested",
    className: "bg-amber-100 text-amber-700",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-green-100 text-green-700",
  },
};

const formatDate = (value) => {
  if (!value) return "N/A";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.detail ||
    "Unable to load submissions. Please try again."
  );
};

export default function BrandSubmissions() {
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchSubmissions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/submissions/");

      const result = response.data?.data;

      setSubmissions(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmissions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const stats = useMemo(() => {
    return {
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
    };
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((item) => {
      const keyword = search.toLowerCase().trim();

      const matchesSearch =
        !keyword ||
        String(item.contract_number || "").toLowerCase().includes(keyword) ||
        String(item.submitted_by_name || "").toLowerCase().includes(keyword) ||
        String(item.contract || "").toLowerCase().includes(keyword) ||
        String(item.description || "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter]);

  const handleViewDetails = (submissionId) => {
    navigate(`/brand/submissions/${submissionId}`);
  };

  const statCards = [
    {
      title: "Total Submissions",
      value: stats.total,
      icon: FileCheck2,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Pending Review",
      value: stats.submitted,
      icon: Clock,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Revision Requested",
      value: stats.revision,
      icon: RotateCcw,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Approved",
      value: stats.approved,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Brand Portal</span>
              <span>/</span>
              <span>Collaboration</span>
              <span>/</span>
              <span className="text-slate-700">Work Submissions</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Work Submissions
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review, manage and track work submitted by your selected students.
            </p>
          </div>

          <button
            onClick={() => fetchSubmissions(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                      {card.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon className={card.color} size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div className="flex-1 text-sm">{error}</div>

            <button
              onClick={() => fetchSubmissions()}
              className="text-sm font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by contract, student or description..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className="text-slate-500" />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-w-44 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Submissions</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="REVISION_REQUESTED">
                  Revision Requested
                </option>
                <option value="APPROVED">Approved</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submission List */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                All Submissions
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Showing {filteredSubmissions.length} of {submissions.length} submissions
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle className="animate-spin text-indigo-600" size={32} />
              <p className="text-sm text-slate-500">
                Loading submissions...
              </p>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-4 text-center">
              <div className="mb-4 rounded-full bg-slate-100 p-5">
                <FileText size={32} className="text-slate-400" />
              </div>

              <h3 className="font-semibold text-slate-800">
                No submissions found
              </h3>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                {submissions.length === 0
                  ? "Student work submissions will appear here when they submit their work."
                  : "Try changing your search keyword or status filter."}
              </p>

              {(search || statusFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                  className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Submission</th>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Contract</th>
                    <th className="px-5 py-4 font-semibold">Version</th>
                    <th className="px-5 py-4 font-semibold">Submitted</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((item) => {
                    const status =
                      statusConfig[item.status] || {
                        label: item.status || "Unknown",
                        className: "bg-slate-100 text-slate-600",
                      };

                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-indigo-50 p-2">
                              <FileText size={19} className="text-indigo-600" />
                            </div>

                            <div className="max-w-xs">
                              <p className="font-semibold text-slate-800">
                                Submission #{item.id}
                              </p>
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {item.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <UserRound size={15} className="text-slate-400" />
                            <span>
                              {item.submitted_by_name || "Student"}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <BriefcaseBusiness size={15} className="text-slate-400" />
                            <span>
                              {item.contract_number || `#${item.contract}`}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                            v{item.version_number}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CalendarDays size={15} className="text-slate-400" />
                            {formatDate(item.submitted_at)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => handleViewDetails(item.id)}
                            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
