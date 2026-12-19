
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  const trimmedUrl = url.trim();

  if (!trimmedUrl) return "";

  if (/^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl;
  }

  const origin = (api.defaults.baseURL || "").replace(
    /\/api\/v1\/?$/,
    ""
  );

  return `${origin}/${trimmedUrl.replace(/^\/+/, "")}`;
};

const profileFields = [
  "company_name",
  "industry",
  "description",
  "website",
  "company_size",
  "logo",
  "company_email",
  "contact_person",
  "contact_phone",
  "business_address",
  "country",
  "city",
];

function Icon({ name, className = "h-6 w-6" }) {
  const paths = {
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    credit: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20M7 15h3" />
      </>
    ),
    building: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 21V9h6v12M3 9h18M7 6h.01M17 6h.01" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18M8 15l4-4 4 3 5-7" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    package: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
      </>
    ),
    edit: (
      <>
        <path d="m16 4 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15v5Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.building}
    </svg>
  );
}

const quickLinks = [
  {
    title: "Create New GIG",
    description: "Launch a new opportunity and connect with talented students.",
    link: "/brand/gigs/create",
    icon: "plus",
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "My GIGs",
    description: "Manage your campaigns and student opportunities.",
    link: "/brand/gigs",
    icon: "briefcase",
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Applications",
    description: "Review applications and discover student talent.",
    link: "/brand/applications",
    icon: "users",
    color: "bg-violet-50 text-violet-700",
  },
  {
    title: "Packages",
    description: "Explore membership packages for your business.",
    link: "/brand/subscription",
    icon: "package",
    color: "bg-amber-50 text-amber-700",
  },
];

export default function BrandDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logoError, setLogoError] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const response = await api.get("/brand/profile/");

        if (!active) return;

        if (!response.data) {
          navigate("/brand/profile", { replace: true });
          return;
        }

        setProfile(response.data);
        setLogoError(false);
        setCoverError(false);
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 404) {
          navigate("/brand/profile", { replace: true });
          return;
        }

        setError(
          err.response?.data?.detail ||
            "Unable to load your dashboard."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  const completion = useMemo(() => {
    if (!profile) return 0;

    const completed = profileFields.filter((field) => {
      const value = profile[field];

      return (
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
      );
    }).length;

    return Math.round(
      (completed / profileFields.length) * 100
    );
  }, [profile]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="m-6 rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="font-semibold text-red-700">
          {error || "Unable to load brand profile."}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  const logo = getMediaUrl(profile.logo);
  const cover = getMediaUrl(profile.cover_image);

  const showCover = cover && !coverError;
  const showLogo = logo && !logoError;

  const stats = [
    {
      title: "Active GIGs",
      value: "—",
      icon: "briefcase",
      note: "Your active opportunities",
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      title: "Applications",
      value: "—",
      icon: "users",
      note: "Student applications",
      color: "text-violet-700",
      bg: "bg-violet-50",
    },
    {
      title: "Subscription",
      value: "—",
      icon: "credit",
      note: "Membership overview",
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
    {
      title: "Profile Completion",
      value: `${completion}%`,
      icon: "building",
      note: "Company profile progress",
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F7FB]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">

        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
              Brand Management
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your company and grow your student network.
            </p>
          </div>

          <Link
            to="/brand/profile"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:self-auto"
          >
            <Icon name="edit" className="h-4 w-4" />
            Edit Company Profile
          </Link>
        </div>

        {/* Hero Banner */}
        <section
          className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#10264B] via-[#17447B] to-[#315FC0] shadow-xl"
          style={
            showCover
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(9,25,54,.94), rgba(20,55,105,.76), rgba(37,78,145,.55)), url("${cover}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }
              : undefined
          }
        >
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-36 right-1/3 h-72 w-72 rounded-full bg-blue-300/10 blur-3xl" />

          <div className="relative grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.15fr_.85fr] lg:px-12">
            <div>
              <div className="flex items-center gap-4">
                {showLogo ? (
                  <img
                    src={logo}
                    alt={`${profile.company_name} logo`}
                    onError={() => setLogoError(true)}
                    className="h-16 w-16 rounded-2xl border border-white/30 bg-white object-contain p-1.5 shadow-xl sm:h-[72px] sm:w-[72px]"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 sm:h-[72px] sm:w-[72px]">
                    <Icon name="building" className="h-8 w-8 text-white" />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-200">
                    Official Brand Workspace
                  </p>

                  <h2 className="mt-1 truncate text-lg font-extrabold text-white sm:text-xl">
                    {profile.company_name}
                  </h2>

                  <p className="mt-1 text-xs text-blue-200">
                    {profile.industry || "Business Profile"}
                  </p>
                </div>
              </div>

              <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
                Welcome back!
                <span className="mt-1 block text-blue-200">
                  Let's grow together.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                Build meaningful connections, discover talented students
                and grow your brand through exciting opportunities.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/brand/gigs/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <Icon name="plus" className="h-4 w-4" />
                  Create a GIG
                </Link>

                <Link
                  to="/brand/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  View Company Profile
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Dashboard Illustration */}
            <div className="hidden items-center justify-center lg:flex">
              <svg
                viewBox="0 0 400 280"
                className="w-full max-w-sm drop-shadow-xl"
                fill="none"
              >
                <circle cx="205" cy="137" r="112" fill="#FFFFFF" fillOpacity=".07" />
                <circle cx="205" cy="137" r="82" stroke="#FFFFFF" strokeOpacity=".18" strokeDasharray="5 7" />
                <rect x="90" y="60" width="220" height="155" rx="16" fill="#FFFFFF" fillOpacity=".13" stroke="#FFFFFF" strokeOpacity=".5" />
                <rect x="108" y="80" width="184" height="112" rx="9" fill="#F8FAFC" />
                <rect x="122" y="94" width="65" height="8" rx="4" fill="#CBD5E1" />
                <rect x="122" y="110" width="145" height="5" rx="2.5" fill="#E2E8F0" />
                <rect x="122" y="135" width="28" height="42" rx="5" fill="#93C5FD" />
                <rect x="158" y="122" width="28" height="55" rx="5" fill="#60A5FA" />
                <rect x="194" y="108" width="28" height="69" rx="5" fill="#3B82F6" />
                <rect x="230" y="96" width="28" height="81" rx="5" fill="#2563EB" />
                <path d="M75 219H325L302 236H98L75 219Z" fill="#DBEAFE" />
                <rect x="164" y="225" width="72" height="5" rx="2.5" fill="#93C5FD" />
                <circle cx="305" cy="68" r="24" fill="#FBBF24" />
                <path d="m296 68 6 6 12-13" stroke="#713F12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="87" cy="133" r="17" fill="#A78BFA" />
                <path d="M81 133h12M87 127v12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="315" cy="190" r="13" fill="#34D399" />
                <path d="m309 190 4 4 8-9" stroke="#064E3B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              At a Glance
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Workspace Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A quick look at your brand activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <article
                key={item.title}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      {item.title}
                    </p>

                    <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                      {item.value}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-3.5 transition duration-300 group-hover:scale-110 ${item.bg} ${item.color}`}>
                    <Icon name={item.icon} className="h-6 w-6" />
                  </div>
                </div>

                <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-medium text-slate-400">
                  {item.note}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Quick Access */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Workspace Tools
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Quick Access
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Everything you need to manage your brand in one place.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                to={item.link}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
              >
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-50 opacity-0 transition duration-300 group-hover:opacity-100" />

                <div className={`relative flex h-13 w-13 items-center justify-center rounded-2xl p-3 ${item.color}`}>
                  <Icon name={item.icon} className="h-7 w-7" />
                </div>

                <h3 className="relative mt-5 text-lg font-extrabold text-slate-900 transition group-hover:text-blue-700">
                  {item.title}
                </h3>

                <p className="relative mt-2 min-h-[60px] text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <div className="relative mt-5 flex items-center gap-2 text-sm font-bold text-blue-700">
                  Open Section
                  <Icon
                    name="arrow"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Company Profile and Getting Started */}
        <section className="grid gap-6 lg:grid-cols-2">

          {/* Company Profile */}
          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-700">
                  Company Details
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  Your Brand Profile
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Keep your company information up to date.
                </p>
              </div>

              <div className="rounded-2xl bg-blue-50 p-3.5 text-blue-700">
                <Icon name="building" className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">
                  Profile Completion
                </span>

                <span className="text-xl font-extrabold text-blue-700">
                  {completion}%
                </span>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 transition-all duration-700"
                  style={{ width: `${completion}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Complete your company details to build brand credibility.
              </p>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <Icon name="building" className="h-4 w-4" />
                  Industry
                </div>

                <p className="mt-2 font-bold text-slate-800">
                  {profile.industry || "Not provided"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <Icon name="globe" className="h-4 w-4" />
                  Location
                </div>

                <p className="mt-2 font-bold text-slate-800">
                  {[profile.city, profile.country].filter(Boolean).join(", ") || "Not provided"}
                </p>
              </div>
            </div>

            <Link
              to="/brand/profile"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
            >
              Update Company Profile
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </article>

          {/* Getting Started */}
          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-indigo-50 p-3.5 text-indigo-700">
                <Icon name="chart" className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
                  Your Journey
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  Getting Started
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Grow your brand in a few simple steps.
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-6">
              {[
                {
                  number: "01",
                  title: "Build Your Brand Identity",
                  description: "Keep your company profile, logo and business details updated.",
                },
                {
                  number: "02",
                  title: "Explore Available Packages",
                  description: "Choose a suitable package for your campaign needs.",
                },
                {
                  number: "03",
                  title: "Publish Your First GIG",
                  description: "Create opportunities and connect with talented students.",
                },
              ].map((item, index) => (
                <div key={item.number} className="flex gap-4">
                  <div className="relative flex flex-col items-center">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-700">
                      {item.number}
                    </div>

                    {index !== 2 && (
                      <div className="absolute top-12 h-8 w-px bg-blue-100" />
                    )}
                  </div>

                  <div className="pb-1">
                    <h3 className="font-bold text-slate-800">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/brand/gigs/create"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#153E75] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-800"
            >
              Start Creating Opportunities
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </article>
        </section>

        {/* Footer Note */}
        <div className="border-t border-slate-200 py-5 text-center">
          <p className="text-xs font-medium text-slate-400">
            Your Brand Workspace · Student–Brand Opportunity Marketplace
          </p>
        </div>

      </div>
    </main>
  );
}
