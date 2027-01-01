
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  MapPin,
  Clock3,
  Users,
  Wallet,
  ArrowUpRight,
  RefreshCw,
  SlidersHorizontal,
  X,
  Sparkles,
} from "lucide-react";

import api from "../../api/axios";

function StudentExploreGigs() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [workMode, setWorkMode] = useState("ALL");

  const fetchGigs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/gigs/");
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.results || data?.data || data?.gigs || [];

      setGigs(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Student GIG fetch error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load GIG opportunities. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGigs();
  }, [fetchGigs]);

  const getCategory = (gig) =>
    gig.category_name ||
    gig.category?.name ||
    (typeof gig.category === "string" ? gig.category : "") ||
    "General";

  const getBrand = (gig) =>
    gig.brand_name ||
    gig.brand?.company_name ||
    gig.company_name ||
    "Verified Brand";

  const getBudget = (gig) => {
    const amount =
      gig.student_net_earning ??
      gig.gross_compensation ??
      gig.budget ??
      gig.total_budget ??
      gig.compensation_amount;

    if (amount === undefined || amount === null) {
      return "Negotiable";
    }

    return `৳${Number(amount).toLocaleString("en-BD")}`;
  };

  const getDeadline = (gig) => {
    const value = gig.application_deadline || gig.deadline;

    if (!value) return "Flexible";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Flexible";

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getMode = (gig) => {
    const mode = gig.work_mode || "REMOTE";

    return mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase();
  };

  const categories = useMemo(() => {
    const values = gigs.map(getCategory).filter(Boolean);
    return ["ALL", ...new Set(values)];
  }, [gigs]);

  const filteredGigs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return gigs.filter((gig) => {
      const searchableText = [
        gig.title,
        gig.short_description,
        gig.description,
        getBrand(gig),
        getCategory(gig),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesCategory =
        category === "ALL" || getCategory(gig) === category;

      const matchesMode =
        workMode === "ALL" ||
        (gig.work_mode || "REMOTE").toUpperCase() === workMode;

      return matchesSearch && matchesCategory && matchesMode;
    });
  }, [gigs, search, category, workMode]);

  const clearFilters = () => {
    setSearch("");
    setCategory("ALL");
    setWorkMode("ALL");
  };

  const hasFilters =
    search.trim() !== "" ||
    category !== "ALL" ||
    workMode !== "ALL";

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
            <Sparkles size={14} />
            STUDENT GIG MARKETPLACE
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Explore GIG Opportunities
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Discover real projects from brands, apply for opportunities,
                build your experience and earn.
              </p>
            </div>

            <button
              onClick={fetchGigs}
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
        </div>

        {/* Search and Filters */}
        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr]">

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Search opportunities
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
                  placeholder="Search GIG, brand or keyword..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
              >
                <option value="ALL">All Categories</option>

                {categories
                  .filter((item) => item !== "ALL")
                  .map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Work Mode
              </label>

              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
              >
                <option value="ALL">All Work Modes</option>
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">Onsite</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>

          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <SlidersHorizontal size={15} />
              {filteredGigs.length} opportunities found
            </p>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="mb-5 h-12 w-12 rounded-xl bg-slate-100" />
                <div className="mb-3 h-4 w-28 rounded bg-slate-100" />
                <div className="mb-3 h-6 w-3/4 rounded bg-slate-100" />
                <div className="mb-6 h-4 w-1/2 rounded bg-slate-100" />
                <div className="h-24 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-6 py-14 text-center">
            <p className="font-semibold text-slate-700">{error}</p>

            <button
              onClick={fetchGigs}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredGigs.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <BriefcaseBusiness size={30} />
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-900">
              {gigs.length === 0
                ? "No Published GIGs Available"
                : "No Matching Opportunities"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {gigs.length === 0
                ? "New opportunities will appear here when brands publish their GIGs."
                : "Try changing your search keyword or filters to find more opportunities."}
            </p>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* GIG Cards */}
        {!loading && !error && filteredGigs.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredGigs.map((gig) => (
              <article
                key={gig.id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/40"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <span className="max-w-[150px] truncate rounded-full bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-violet-700">
                    {getCategory(gig)}
                  </span>
                </div>

                <div className="mb-2 text-xs font-bold text-slate-500">
                  {getBrand(gig)}
                </div>

                <h2 className="line-clamp-2 min-h-[52px] text-lg font-black leading-6 text-slate-900 transition group-hover:text-violet-700">
                  {gig.title || "Untitled GIG"}
                </h2>

                <p className="mt-2 line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
                  {gig.short_description ||
                    gig.description ||
                    "Explore this opportunity and learn more about the project."}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <MapPin size={13} />
                      Work Mode
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-700">
                      {getMode(gig)}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <Clock3 size={13} />
                      Deadline
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-700">
                      {getDeadline(gig)}
                    </p>
                  </div>

                  <div className="col-span-2 border-t border-slate-200 pt-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <Users size={13} />
                      Required Students
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-700">
                      {gig.required_students || gig.applicant_limit || 1} Students
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5 mt-5">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                      <Wallet size={14} />
                      Potential Earnings
                    </p>
                    <p className="mt-1 text-xl font-black text-slate-900">
                      {getBudget(gig)}
                    </p>
                  </div>

                  <Link
                    to={`/gigs/${gig.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-700"
                  >
                    View Details
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default StudentExploreGigs;
