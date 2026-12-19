
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  MapPin,
  Clock3,
  Users,
  Sparkles,
  RefreshCw,
  Wallet,
  Zap,
} from "lucide-react";

import api from "../../api/axios";

function OpportunitiesSection() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFeaturedGigs();
  }, []);

  const fetchFeaturedGigs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/gigs/");
      const data = response.data;

      const gigList = Array.isArray(data)
        ? data
        : data.results || data.data || [];

      setGigs(gigList.slice(0, 6));
    } catch (err) {
      console.error("Featured GIG fetch error:", err);
      setError("Unable to load opportunities right now.");
    } finally {
      setLoading(false);
    }
  };

  const formatBudget = (gig) => {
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

  const getBrandName = (gig) =>
    gig.brand_name ||
    gig.brand?.company_name ||
    gig.company_name ||
    "Verified Brand";

  const getCategoryName = (gig) =>
    gig.category_name ||
    gig.category?.name ||
    (typeof gig.category === "string" ? gig.category : null) ||
    "General";

  const getWorkMode = (gig) => {
    const mode = gig.work_mode || "REMOTE";
    return mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase();
  };

  const getDeadline = (gig) => {
    const deadline = gig.application_deadline || gig.deadline;

    if (!deadline) return "Flexible";

    const date = new Date(deadline);

    if (Number.isNaN(date.getTime())) return "Flexible";

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="relative overflow-hidden bg-[#F7F7FF] py-20 sm:py-24 lg:py-28">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-[#DCD6FF]/50 blur-[110px]" />
        <div className="absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-[#D9ECFF]/60 blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-7 lg:mb-14 lg:flex-row lg:items-end">

          <div className="max-w-2xl">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDD9FF] bg-white px-4 py-2 shadow-sm">
              <Sparkles size={15} className="text-[#6551D8]" />

              <span className="text-xs font-extrabold uppercase tracking-[0.13em] text-[#6551D8]">
                Explore Opportunities
              </span>
            </div>

            <h2 className="text-3xl font-black leading-tight tracking-tight text-[#17152F] sm:text-4xl lg:text-5xl">
              Opportunities That
              <span className="mt-1 block bg-gradient-to-r from-[#5B4BDB] via-[#7865F5] to-[#2399F2] bg-clip-text text-transparent">
                Move You Forward.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-[#77758F] sm:text-lg">
              Explore exciting projects from brands, showcase your
              creativity, gain real-world experience, and earn
              while building your future.
            </p>

          </div>

          <Link
            to="/gigs"
            className="group inline-flex w-fit items-center gap-3 rounded-xl bg-[#17152F] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#17152F]/10 transition duration-300 hover:-translate-y-1 hover:bg-[#5B4BDB]"
          >
            Explore All GIGs

            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>

        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-3xl border border-[#EAE8F5] bg-white p-6"
              >
                <div className="mb-6 flex justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-[#EAE8F5]" />
                  <div className="h-6 w-24 rounded-full bg-[#EAE8F5]" />
                </div>

                <div className="mb-3 h-4 w-28 rounded bg-[#EAE8F5]" />
                <div className="mb-3 h-6 w-3/4 rounded bg-[#EAE8F5]" />
                <div className="mb-6 h-4 w-1/2 rounded bg-[#F0EFF8]" />
                <div className="h-24 rounded-2xl bg-[#F7F7FF]" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm">
            <p className="font-semibold text-[#4B4963]">{error}</p>

            <button
              onClick={fetchFeaturedGigs}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B4BDB] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#4033B8]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && gigs.length === 0 && (
          <div className="rounded-3xl border border-[#EAE8F5] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEE9FF] text-[#6551D8]">
              <BriefcaseBusiness size={30} />
            </div>

            <h3 className="mt-5 text-xl font-black text-[#17152F]">
              New Opportunities Are Coming!
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#85839D]">
              Brands are preparing exciting projects. Published
              opportunities will appear here.
            </p>
          </div>
        )}

        {/* GIG Cards */}
        {!loading && !error && gigs.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {gigs.map((gig, index) => (
              <article
                key={gig.id}
                className="group relative flex flex-col overflow-hidden rounded-[26px] border border-[#E9E7F5] bg-white p-6 shadow-[0_8px_35px_-20px_rgba(65,55,145,0.18)] transition duration-300 hover:-translate-y-2 hover:border-[#BEB5FF] hover:shadow-[0_25px_55px_-20px_rgba(91,75,219,0.22)]"
              >

                {/* Top Gradient Accent */}
                <div className={`absolute left-0 top-0 h-1 w-full ${
                  index % 3 === 0
                    ? "bg-gradient-to-r from-[#5B4BDB] to-[#A78BFA]"
                    : index % 3 === 1
                    ? "bg-gradient-to-r from-[#2399F2] to-[#82C9FF]"
                    : "bg-gradient-to-r from-[#8B5CF6] to-[#C4B5FD]"
                }`} />

                {/* Card Top */}
                <div className="mb-6 flex items-start justify-between gap-3">

                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    index % 3 === 0
                      ? "bg-[#EEE9FF] text-[#6551D8]"
                      : index % 3 === 1
                      ? "bg-[#E4F2FF] text-[#2585D4]"
                      : "bg-[#F1E9FF] text-[#8955D8]"
                  }`}>
                    <BriefcaseBusiness size={24} />
                  </div>

                  <span className="max-w-[150px] truncate rounded-full border border-[#E9E6FA] bg-[#F8F7FF] px-3 py-2 text-[11px] font-bold text-[#6551D8]">
                    {getCategoryName(gig)}
                  </span>

                </div>

                {/* GIG Information */}
                <div className="flex-1">

                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#6C5CE7]" />

                    <p className="truncate text-sm font-bold text-[#77758F]">
                      {getBrandName(gig)}
                    </p>
                  </div>

                  <h3 className="line-clamp-2 min-h-[58px] text-xl font-black leading-7 text-[#25223F] transition group-hover:text-[#5B4BDB]">
                    {gig.title || "Untitled Opportunity"}
                  </h3>

                  <p className="mt-3 line-clamp-2 min-h-[44px] text-sm leading-6 text-[#9290A7]">
                    {gig.short_description ||
                      gig.description ||
                      "Explore this opportunity and gain valuable real-world experience."}
                  </p>

                  {/* Information Panel */}
                  <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-[#F8F8FF] p-4">

                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9996B4]">
                        <MapPin size={13} />
                        Work Mode
                      </p>

                      <p className="mt-1.5 text-sm font-bold text-[#4B4963]">
                        {getWorkMode(gig)}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9996B4]">
                        <Clock3 size={13} />
                        Deadline
                      </p>

                      <p className="mt-1.5 text-sm font-bold text-[#4B4963]">
                        {getDeadline(gig)}
                      </p>
                    </div>

                    <div className="col-span-2 border-t border-[#EAE8F5] pt-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9996B4]">
                        <Users size={13} />
                        Required Students
                      </p>

                      <p className="mt-1.5 text-sm font-bold text-[#4B4963]">
                        {gig.required_students || gig.applicant_limit || 1} Students
                      </p>
                    </div>

                  </div>

                </div>

                {/* Card Footer */}
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F0EFF8] pt-5">

                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#9996B4]">
                      <Wallet size={14} />
                      Potential Earnings
                    </p>

                    <p className="mt-1.5 text-xl font-black text-[#25223F]">
                      {formatBudget(gig)}
                    </p>
                  </div>

                  <Link
                    to={`/gigs/${gig.id}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] text-white shadow-md shadow-[#5B4BDB]/20 transition duration-300 hover:scale-110 hover:shadow-lg"
                    aria-label={`View ${gig.title || "GIG"}`}
                  >
                    <ArrowRight size={20} />
                  </Link>

                </div>

              </article>
            ))}

          </div>
        )}

        {/* Bottom CTA */}
        {!loading && !error && gigs.length > 0 && (
          <div className="mt-14 flex flex-col items-center justify-center gap-4 text-center">

            <div className="flex items-center gap-2 text-sm font-semibold text-[#85839D]">
              <Zap size={15} className="text-[#7865F5]" />
              More opportunities are waiting for you
            </div>

            <Link
              to="/gigs"
              className="group inline-flex items-center gap-3 rounded-xl border border-[#DCD9F4] bg-white px-7 py-4 text-sm font-extrabold text-[#5B4BDB] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#5B4BDB] hover:bg-[#5B4BDB] hover:text-white"
            >
              Discover More Opportunities

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

          </div>
        )}

      </div>
    </section>
  );
}

export default OpportunitiesSection;
