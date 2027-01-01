
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Edit3,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import api from "../../api/axios";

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

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  const value = url.trim();
  if (!value) return "";

  if (/^https?:\/\//i.test(value)) return value;

  const origin = (api.defaults.baseURL || "").replace(
    /\/api\/v1\/?$/,
    ""
  );

  return `${origin}/${value.replace(/^\/+/, "")}`;
};

function StatCard({ title, description, icon: Icon, to, theme }) {
  const themes = {
    blue: "bg-blue-50 text-blue-700 group-hover:bg-blue-600",
    violet: "bg-violet-50 text-violet-700 group-hover:bg-violet-600",
    amber: "bg-amber-50 text-amber-700 group-hover:bg-amber-500",
    emerald: "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600",
  };

  return (
    <Link
      to={to}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
    >
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-slate-50 transition group-hover:scale-150 group-hover:bg-blue-50" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">{title}</h3>
          <p className="mt-2 max-w-[190px] text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`rounded-xl p-3 transition duration-300 group-hover:text-white ${
            themes[theme]
          }`}
        >
          <Icon size={23} />
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs font-bold text-blue-700">
          Open Workspace
        </span>
        <ArrowUpRight
          size={17}
          className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-700"
        />
      </div>
    </Link>
  );
}

function QuickLink({ title, description, to, icon: Icon, color }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-md"
    >
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-bold text-slate-800 transition group-hover:text-blue-700">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <ArrowRight
        size={18}
        className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700"
      />
    </Link>
  );
}

function BrandDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logoError, setLogoError] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const navigate = useNavigate();

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/brand/profile/");
      const data = response.data?.data || response.data;

      if (!data || typeof data !== "object") {
        navigate("/brand/profile", { replace: true });
        return;
      }

      setProfile(data);
      setLogoError(false);
      setCoverError(false);
    } catch (err) {
      if (err.response?.status === 404) {
        navigate("/brand/profile", { replace: true });
        return;
      }

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Unable to load your company profile."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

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

    return Math.round((completed / profileFields.length) * 100);
  }, [profile]);

  if (loading && !profile) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <RefreshCw className="animate-spin text-blue-600" size={27} />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-600">
            Preparing your brand workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:m-6">
        <h2 className="font-bold text-red-800">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={fetchProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const logo = getMediaUrl(profile.logo);
  const cover = getMediaUrl(profile.cover_image);

  const showLogo = logo && !logoError;
  const showCover = cover && !coverError;

  const companyName = profile.company_name || "Your Company";
  const location =
    [profile.city, profile.country].filter(Boolean).join(", ") ||
    "Location not provided";

  const quickLinks = [
    {
      title: "Create New GIG",
      description: "Launch a new student opportunity for your brand.",
      to: "/brand/gigs/create",
      icon: Plus,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Manage My GIGs",
      description: "View and manage your published and draft GIGs.",
      to: "/brand/gigs",
      icon: BriefcaseBusiness,
      color: "bg-violet-50 text-violet-700",
    },
    {
      title: "Student Applications",
      description: "Review applications and discover student talent.",
      to: "/brand/applications",
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Membership Packages",
      description: "Explore plans and membership benefits.",
      to: "/brand/subscription",
      icon: Package,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F7FC]">
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">

        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              <LayoutDashboard size={15} />
              Brand Workspace
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your company, opportunities and student connections.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={fetchProfile}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/brand/profile"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Edit3 size={16} />
              Edit Profile
            </Link>
          </div>
        </header>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {error}
          </div>
        )}

        {/* Hero */}
        <section
          className="relative isolate overflow-hidden rounded-[26px] bg-gradient-to-br from-[#10264B] via-[#17447B] to-[#315FC0] shadow-xl"
          style={
            showCover && !coverError
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(9,25,54,.96), rgba(20,55,105,.80), rgba(37,78,145,.62)), url("${cover}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        >
          {showCover && (
            <img
              src={cover}
              alt=""
              onError={() => setCoverError(true)}
              className="absolute inset-0 -z-10 h-full w-full object-cover"
            />
          )}

          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-blue-300/10 blur-3xl" />

          <div className="relative grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-11 lg:grid-cols-[1.2fr_.8fr] lg:px-12">
            <div>
              <div className="flex items-center gap-4">
                {showLogo ? (
                  <img
                    src={logo}
                    alt={`${companyName} logo`}
                    onError={() => setLogoError(true)}
                    className="h-[68px] w-[68px] rounded-2xl border border-white/30 bg-white object-contain p-1.5 shadow-xl sm:h-20 sm:w-20"
                  />
                ) : (
                  <div className="flex h-[68px] w-[68px] items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white sm:h-20 sm:w-20">
                    <Building2 size={34} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200 sm:text-xs">
                    Official Brand Workspace
                  </p>

                  <h2 className="mt-1 truncate text-xl font-extrabold text-white sm:text-2xl">
                    {companyName}
                  </h2>

                  <p className="mt-1 text-xs text-blue-200">
                    {profile.industry || "Business Profile"}
                  </p>
                </div>
              </div>

              <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Welcome back!
                <span className="mt-1 block text-blue-200">
                  Let's grow together.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100">
                Connect with talented students, create meaningful
                opportunities and build your brand with ReachKet.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/brand/gigs/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <Plus size={17} />
                  Create a GIG
                </Link>

                <Link
                  to="/brand/gigs"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Explore My GIGs
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            {/* Hero Side Card */}
            <div className="hidden lg:block">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/15 p-3 text-white">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Your Brand Journey
                    </p>
                    <p className="mt-1 text-xs text-blue-100">
                      Build your presence on ReachKet
                    </p>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-blue-100">
                      Profile Completion
                    </span>
                    <span className="font-extrabold text-white">
                      {completion}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-300 transition-all duration-700"
                      style={{ width: `${completion}%` }}
                    />
                  </div>

                  <p className="mt-3 text-xs leading-5 text-blue-100">
                    Complete your company information to build trust with
                    students and strengthen your brand identity.
                  </p>
                </div>

                <Link
                  to="/brand/profile"
                  className="mt-6 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Complete Company Profile
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Cards */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Workspace Overview
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Manage Your Business
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Access the main areas of your brand workspace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="GIG Management"
              description="Create, publish and manage your student opportunities."
              icon={BriefcaseBusiness}
              to="/brand/gigs"
              theme="blue"
            />

            <StatCard
              title="Applications"
              description="Review student applications and manage candidates."
              icon={ClipboardList}
              to="/brand/applications"
              theme="violet"
            />

            <StatCard
              title="Membership"
              description="Manage your subscription and explore packages."
              icon={CreditCard}
              to="/brand/subscription"
              theme="amber"
            />

            <StatCard
              title="Company Profile"
              description="Update your brand identity and business information."
              icon={Building2}
              to="/brand/profile"
              theme="emerald"
            />
          </div>
        </section>

        {/* Quick Access */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Quick Navigation
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Quick Access
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Jump directly to the tools you use most.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {quickLinks.map((item) => (
              <QuickLink key={item.title} {...item} />
            ))}
          </div>
        </section>

        {/* Company Profile + Subscription */}
        <section className="grid gap-5 xl:grid-cols-2">

          {/* Company Information */}
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Business Information
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  Company Profile
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Building2 size={22} />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-4">
                {showLogo ? (
                  <img
                    src={logo}
                    alt={`${companyName} logo`}
                    onError={() => setLogoError(true)}
                    className="h-16 w-16 rounded-xl border border-slate-200 bg-white object-contain p-1"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <ImageIcon size={27} />
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="truncate text-lg font-extrabold text-slate-900">
                    {companyName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {profile.industry || "Industry not provided"}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <MapPin size={13} />
                    {location}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">
                    Profile Completion
                  </span>
                  <span className="text-lg font-extrabold text-blue-700">
                    {completion}%
                  </span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500 transition-all duration-700"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <Globe size={15} />
                    Website
                  </div>
                  <p className="mt-2 truncate text-sm font-bold text-slate-800">
                    {profile.website || "Not provided"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <Users size={15} />
                    Company Size
                  </div>
                  <p className="mt-2 truncate text-sm font-bold text-slate-800">
                    {profile.company_size || "Not provided"}
                  </p>
                </div>
              </div>

              <Link
                to="/brand/profile"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
              >
                <Edit3 size={16} />
                Edit Company Information
              </Link>
            </div>
          </article>

          {/* Subscription */}
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                  Membership & Billing
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  Subscription Center
                </h2>
              </div>

              <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                <Wallet size={22} />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-2xl bg-gradient-to-br from-[#182B55] via-[#304E91] to-[#6652B9] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                    Brand Membership
                  </span>
                  <ShieldCheck size={22} className="text-blue-200" />
                </div>

                <h3 className="mt-5 text-2xl font-extrabold">
                  Manage Your Plan
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-blue-100">
                  Explore membership packages, subscription benefits and
                  available business tools.
                </p>

                <Link
                  to="/brand/subscription"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-50"
                >
                  View Subscription
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  to="/brand/subscription"
                  className="rounded-xl bg-violet-50 p-4 transition hover:bg-violet-100"
                >
                  <Package size={21} className="text-violet-700" />
                  <p className="mt-3 text-sm font-bold text-violet-900">
                    Available Packages
                  </p>
                  <p className="mt-1 text-xs text-violet-700">
                    Explore plans
                  </p>
                </Link>

                <Link
                  to="/brand/subscription"
                  className="rounded-xl bg-emerald-50 p-4 transition hover:bg-emerald-100"
                >
                  <CheckCircle2 size={21} className="text-emerald-700" />
                  <p className="mt-3 text-sm font-bold text-emerald-900">
                    Membership
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    Manage your plan
                  </p>
                </Link>
              </div>
            </div>
          </article>
        </section>

        {/* Getting Started */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Sparkles size={23} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Grow Your Brand with ReachKet
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Follow these steps to get the most out of your workspace.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <Link to="/brand/profile" className="group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 font-extrabold text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                01
              </div>
              <h3 className="mt-4 font-bold text-slate-900 group-hover:text-blue-700">
                Build Your Brand Identity
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Complete your company profile, logo and business information.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                Update Profile <ArrowRight size={14} />
              </span>
            </Link>

            <Link to="/brand/subscription" className="group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 font-extrabold text-violet-700 transition group-hover:bg-violet-600 group-hover:text-white">
                02
              </div>
              <h3 className="mt-4 font-bold text-slate-900 group-hover:text-violet-700">
                Explore Membership Packages
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Find the membership plan that fits your campaign requirements.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-violet-700">
                Explore Packages <ArrowRight size={14} />
              </span>
            </Link>

            <Link to="/brand/gigs/create" className="group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 font-extrabold text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                03
              </div>
              <h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
                Publish Your First GIG
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create opportunities and connect with talented students.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                Create GIG <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-bold text-slate-700">
              ReachKet Brand Workspace
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Student–Brand Opportunity Marketplace
            </p>
          </div>

          <Link
            to="/brand/profile"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            Company Settings
            <ArrowUpRight size={16} />
          </Link>
        </footer>

      </div>
    </main>
  );
}

export default BrandDashboard;
