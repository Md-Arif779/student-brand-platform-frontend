
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  Search,
  RefreshCw,
  ExternalLink,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  Filter,
} from "lucide-react";

import api from "../../api/axios";

const getStatusStyle = (status) => {
  const value = String(status || "").toUpperCase();

  if (["SHORTLISTED", "HIRED", "ACCEPTED", "APPROVED"].includes(value)) {
    return {
      icon: CheckCircle2,
      className: "bg-green-50 text-green-700 border-green-200",
    };
  }

  if (["REJECTED", "CANCELLED", "WITHDRAWN"].includes(value)) {
    return {
      icon: XCircle,
      className: "bg-red-50 text-red-700 border-red-200",
    };
  }

  if (["PENDING", "SUBMITTED", "UNDER_REVIEW", "REVIEWING"].includes(value)) {
    return {
      icon: Clock3,
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }

  return {
    icon: AlertCircle,
    className: "bg-slate-100 text-slate-600 border-slate-200",
  };
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getGigId = (application) => {
  if (typeof application.gig === "object" && application.gig !== null) {
    return application.gig.id;
  }

  return application.gig;
};

function StudentMyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student/applications/");
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.results || data?.data || data?.applications || [];

      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Student applications fetch error:", err);

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Unable to load your applications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((application) => {
      const title = application.gig_title || "";
      const status = application.status || "";
      const brand = application.brand_name || "";

      const matchesSearch = [title, status, brand]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        String(status).toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const statusCounts = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((item) =>
        ["PENDING", "SUBMITTED", "UNDER_REVIEW", "REVIEWING"].includes(
          String(item.status).toUpperCase()
        )
      ).length,
      shortlisted: applications.filter((item) =>
        ["SHORTLISTED", "HIRED", "ACCEPTED", "APPROVED"].includes(
          String(item.status).toUpperCase()
        )
      ).length,
      rejected: applications.filter((item) =>
        ["REJECTED", "CANCELLED", "WITHDRAWN"].includes(
          String(item.status).toUpperCase()
        )
      ).length,
    };
  }, [applications]);

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
              <BriefcaseBusiness size={14} />
              STUDENT WORKSPACE
            </div>

            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              My Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track your GIG applications and stay updated on their progress.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-300 hover:text-violet-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Applications",
              value: statusCounts.total,
              icon: FileText,
              color: "text-violet-600",
              bg: "bg-violet-50",
            },
            {
              label: "Pending Review",
              value: statusCounts.pending,
              icon: Clock3,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Shortlisted / Accepted",
              value: statusCounts.shortlisted,
              icon: CheckCircle2,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "Rejected / Withdrawn",
              value: statusCounts.rejected,
              icon: XCircle,
              color: "text-red-600",
              bg: "bg-red-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-3xl font-black text-slate-900">
                      {loading ? "—" : item.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search and Filter */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 md:grid-cols-[1fr_260px]">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Search Applications
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by GIG title or status..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-600">
                <Filter size={14} />
                Application Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
              >
                <option value="ALL">All Applications</option>
                <option value="PENDING">Pending</option>
                <option value="SHORTLISTED">Shortlisted</option>
                <option value="REJECTED">Rejected</option>
                <option value="HIRED">Hired</option>
              </select>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {loading ? "—" : filteredApplications.length}
              </span>{" "}
              applications
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="mb-4 h-5 w-1/3 rounded bg-slate-100" />
                <div className="mb-3 h-4 w-1/2 rounded bg-slate-100" />
                <div className="h-20 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-6 py-14 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />

            <p className="mt-4 font-semibold text-slate-700">{error}</p>

            <button
              onClick={fetchApplications}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredApplications.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <BriefcaseBusiness size={30} />
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-900">
              {applications.length === 0
                ? "No Applications Yet"
                : "No Matching Applications"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {applications.length === 0
                ? "When you apply for a GIG, your application will appear here."
                : "Try another search keyword or select a different status."}
            </p>

            {applications.length === 0 && (
              <Link
                to="/student/gigs"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
              >
                Explore GIGs
                <ExternalLink size={16} />
              </Link>
            )}
          </div>
        )}

        {/* Applications */}
        {!loading && !error && filteredApplications.length > 0 && (
          <div className="space-y-4">
            {filteredApplications.map((application) => {
              const status = getStatusStyle(application.status);
              const StatusIcon = status.icon;
              const gigId = getGigId(application);

              return (
                <article
                  key={application.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <BriefcaseBusiness size={23} />
                      </div>

                      <div>
                        <h2 className="text-lg font-black text-slate-900">
                          {application.gig_title || "GIG Opportunity"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          {application.brand_name || "Brand"}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            Applied: {formatDate(application.applied_at)}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <FileText size={14} />
                            Application #{application.id}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}
                    >
                      <StatusIcon size={14} />
                      {String(application.status || "UNKNOWN").replaceAll(
                        "_",
                        " "
                      )}
                    </span>
                  </div>

                  {application.cover_letter && (
                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-600">
                        <FileText size={14} />
                        Your Cover Letter
                      </p>

                      <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                        {application.cover_letter}
                      </p>
                    </div>
                  )}

                  {application.brand_note && (
                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                      <p className="mb-2 flex items-center gap-2 text-xs font-bold text-blue-700">
                        <Users size={14} />
                        Brand's Note
                      </p>

                      <p className="whitespace-pre-line text-sm leading-6 text-blue-800">
                        {application.brand_note}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-400">
                      Last updated: {formatDate(application.updated_at)}
                    </p>

                    {gigId && (
                      <Link
                        to={`/gigs/${gigId}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
                      >
                        View GIG Details
                        <ExternalLink size={15} />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentMyApplications;
