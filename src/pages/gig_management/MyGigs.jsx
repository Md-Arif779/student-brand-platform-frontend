
import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  BriefcaseBusiness,
  CalendarDays,
  RefreshCw,
  Users,
  Wallet,
  Eye,
  Search,
  AlertCircle,
  LoaderCircle,
  Pencil,
} from "lucide-react";

import api from "../../api/axios";

// GIG Status Styles
const statusStyles = {
  PUBLISHED: "bg-green-100 text-green-700",
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  CHANGES_REQUIRED: "bg-orange-100 text-orange-700",
  PAUSED: "bg-orange-100 text-orange-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-purple-100 text-purple-700",
  CLOSED: "bg-gray-200 text-gray-700",
};

// Status Filter Options
const statusOptions = [
  "ALL",
  "PUBLISHED",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "CHANGES_REQUIRED",
  "PAUSED",
  "IN_PROGRESS",
  "COMPLETED",
  "CLOSED",
];

// Format Date
function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Format Compensation
function formatAmount(amount, currency = "BDT") {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "Not specified";
  }

  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("en-BD")}`;
  }
}

// API Error Message
function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat()[0];

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  if (!error?.response) {
    return "Cannot connect to the server. Please check your backend.";
  }

  return "Unable to load your GIGs. Please try again.";
}

// Get GIG Category
function getGigCategory(gig) {
  if (typeof gig.category_name === "string") {
    return gig.category_name;
  }

  if (typeof gig.category === "object" && gig.category !== null) {
    return gig.category.name || "Uncategorized";
  }

  return "Uncategorized";
}

function MyGigs() {
  const navigate = useNavigate();

  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("ALL");

  // Fetch Brand GIGs
  const fetchGigs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/brand/gigs/");

      const responseData =
        response?.data?.data ?? response?.data;

      let gigList = [];

      if (Array.isArray(responseData)) {
        gigList = responseData;
      } else if (Array.isArray(responseData?.results)) {
        gigList = responseData.results;
      }

      setGigs(gigList);
    } catch (err) {
      console.error("My GIGs API Error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial API Call
  useEffect(() => {
    fetchGigs();
  }, [fetchGigs]);

  // Search and Status Filtering
  const filteredGigs = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return gigs.filter((gig) => {
      const matchesStatus =
        activeStatus === "ALL" ||
        gig.status === activeStatus;

      const categoryName = getGigCategory(gig);

      const matchesSearch =
        !searchText ||
        gig.title?.toLowerCase().includes(searchText) ||
        categoryName.toLowerCase().includes(searchText) ||
        String(gig.id).includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [gigs, activeStatus, search]);

  // Count GIGs by Status
  const statusCount = useCallback(
    (status) => {
      if (status === "ALL") {
        return gigs.length;
      }

      return gigs.filter(
        (gig) => gig.status === status
      ).length;
    },
    [gigs]
  );

  // Check whether GIG can be edited
  const canEditGig = (gig) => {
    return ["DRAFT", "CHANGES_REQUIRED"].includes(gig.status);
  };

  // Navigate to Edit GIG
  const handleEditGig = (gig) => {
    navigate(`/brand/gigs/create?id=${gig.id}`);
  };

  // Navigate to GIG Details
  const handleViewDetails = (gig) => {
    navigate(`/brand/gigs/${gig.id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                My GIGs
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage and track all your brand campaigns.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchGigs(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total GIGs */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total GIGs
              </p>

              <BriefcaseBusiness
                className="text-blue-600"
                size={21}
              />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {gigs.length}
            </h2>
          </div>

          {/* Published */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Published
              </p>

              <Eye className="text-green-600" size={21} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {statusCount("PUBLISHED")}
            </h2>
          </div>

          {/* Drafts */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Drafts
              </p>

              <Wallet className="text-orange-600" size={21} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {statusCount("DRAFT")}
            </h2>
          </div>

          {/* Under Review */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Under Review
              </p>

              <Users className="text-purple-600" size={21} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {statusCount("UNDER_REVIEW") +
                statusCount("SUBMITTED")}
            </h2>
          </div>

        </div>

        {/* Search and Status Filters */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

          {/* Search */}
          <div className="relative mb-5">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by GIG title, category or ID..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Status Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeStatus === status
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status === "ALL"
                  ? "All"
                  : status.replaceAll("_", " ")}

                {" "}({statusCount(status)})
              </button>
            ))}
          </div>

        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Something went wrong
              </p>

              <p className="mt-1">{error}</p>

              <button
                type="button"
                onClick={() => fetchGigs()}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>

          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-16">

            <LoaderCircle
              size={35}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading your GIGs...
            </p>

          </div>
        )}

        {/* GIG List */}
        {!loading && !error && (
          <div className="space-y-4">

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Campaign List
              </h2>

              <span className="text-sm text-slate-500">
                {filteredGigs.length} GIG(s) found
              </span>
            </div>

            {/* Empty State */}
            {filteredGigs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

                <BriefcaseBusiness
                  size={42}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  No GIGs found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {gigs.length === 0
                    ? "You have not created any GIG yet."
                    : "No campaigns match your current search or filter."}
                </p>

              </div>
            ) : (

              /* Campaign Cards */
              filteredGigs.map((gig) => (

                <div
                  key={gig.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >

                  <div className="p-5">

                    {/* GIG Header */}
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

                      <div className="min-w-0 flex-1">

                        <div className="flex flex-wrap items-center gap-2">

                          <h3 className="text-lg font-bold text-slate-900">
                            {gig.title || "Untitled GIG"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              statusStyles[gig.status] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {gig.status?.replaceAll("_", " ") ||
                              "UNKNOWN"}
                          </span>

                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                          {getGigCategory(gig)}
                          {" · "}
                          GIG ID: #{gig.id}
                        </p>

                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                          {gig.description ||
                            "No description available."}
                        </p>

                      </div>

                      {/* Action Buttons */}
                      <div className="flex shrink-0 flex-wrap gap-2">

                        {/* Edit Button */}
                        {canEditGig(gig) && (
                          <button
                            type="button"
                            onClick={() => handleEditGig(gig)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            <Pencil size={16} />
                            Edit GIG
                          </button>
                        )}

                        {/* View Details Button */}
                        <button
                          type="button"
                          onClick={() => handleViewDetails(gig)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                      </div>

                    </div>

                    {/* Main Information */}
                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">

                      {/* Compensation */}
                      <div>
                        <p className="text-xs text-slate-400">
                          Compensation
                        </p>

                        <p className="mt-1 font-bold text-slate-800">
                          {formatAmount(
                            gig.compensation_amount,
                            gig.currency || "BDT"
                          )}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {gig.compensation_type?.replaceAll(
                            "_",
                            " "
                          ) || ""}
                        </p>
                      </div>

                      {/* Required Students */}
                      <div>
                        <p className="text-xs text-slate-400">
                          Required Students
                        </p>

                        <p className="mt-1 font-bold text-slate-800">
                          {gig.required_students ??
                            "Not specified"}
                        </p>
                      </div>

                      {/* Application Deadline */}
                      <div>
                        <p className="text-xs text-slate-400">
                          Application Deadline
                        </p>

                        <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                          <CalendarDays
                            size={15}
                            className="text-blue-600"
                          />

                          {formatDate(
                            gig.application_deadline
                          )}
                        </p>
                      </div>

                      {/* Created Date */}
                      <div>
                        <p className="text-xs text-slate-400">
                          Created Date
                        </p>

                        <p className="mt-1 font-semibold text-slate-800">
                          {formatDate(gig.created_at)}
                        </p>
                      </div>

                    </div>

                  </div>

                </div>

              ))
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default MyGigs;
