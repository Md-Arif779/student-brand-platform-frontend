
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  UserRound,
  GraduationCap,
  ShieldCheck,
  BriefcaseBusiness,
  FileText,
  Bookmark,
  Handshake,
  ClipboardList,
  History,
  Star,
  Wallet,
  TrendingUp,
  CreditCard,
  Banknote,
  Bell,
  BookOpen,
  FolderOpen,
  Share2,
  Settings,
  LifeBuoy,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";
import { API_ENDPOINTS } from "../../api/endpoints";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "border-amber-200 bg-amber-50 text-amber-800",
    description: "Your verification is waiting for admin review.",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "border-blue-200 bg-blue-50 text-blue-800",
    description: "The admin is reviewing your information.",
  },
  APPROVED: {
    label: "Approved",
    color: "border-green-200 bg-green-50 text-green-800",
    description: "Your student verification has been approved.",
  },
  REJECTED: {
    label: "Rejected",
    color: "border-red-200 bg-red-50 text-red-800",
    description: "Review the admin feedback and resubmit your information.",
  },
  RESUBMIT_REQUIRED: {
    label: "Resubmission Required",
    color: "border-orange-200 bg-orange-50 text-orange-800",
    description: "Please update the information requested by the admin.",
  },
  NOT_SUBMITTED: {
    label: "Not Submitted",
    color: "border-slate-200 bg-slate-50 text-slate-700",
    description: "Submit your university verification information to get started.",
  },
};

const CURRENCY = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const MODULE_GROUPS = [
  {
    title: "My Profile",
    description: "Manage your student identity and professional information.",
    items: [
      { title: "My Profile", description: "Personal details and introduction.", path: "/student/profile", icon: UserRound },
      { title: "Education", description: "Your academic background.", path: "/student/education", icon: GraduationCap },
      { title: "University Verification", description: "Manage university verification.", path: "/student/verification", icon: ShieldCheck },
      { title: "Skills & Interests", description: "Showcase your skills and interests.", path: "/student/skills", icon: BookOpen },
      { title: "Portfolio", description: "Your projects and introduction video.", path: "/student/portfolio", icon: FolderOpen },
      { title: "Social Profiles", description: "Connect your professional profiles.", path: "/student/social-profiles", icon: Share2 },
    ],
  },
  {
    title: "GIG Marketplace",
    description: "Discover opportunities and manage your applications.",
    items: [
      { title: "Explore GIGs", description: "Find opportunities from brands.", path: "/student/gigs", icon: BriefcaseBusiness },
      { title: "My Applications", description: "Track your submitted applications.", path: "/student/applications", icon: FileText },
      { title: "Saved GIGs", description: "Access your saved opportunities.", path: "/student/saved-gigs", icon: Bookmark },
    ],
  },
  {
    title: "My Work",
    description: "Manage your contracts, submissions and reviews.",
    items: [
      { title: "My Contracts", description: "View your active and completed contracts.", path: "/student/contracts", icon: Handshake },
      { title: "Work Submissions", description: "Submit and manage your work.", path: "/student/submissions", icon: ClipboardList },
      { title: "Submission History", description: "Review your previous submissions.", path: "/student/submissions/history", icon: History },
      { title: "My Reviews", description: "See feedback on your work.", path: "/student/reviews", icon: Star },
    ],
  },
  {
    title: "Wallet & Earnings",
    description: "Track your income, transactions and withdrawals.",
    items: [
      { title: "My Wallet", description: "Check your available balance.", path: "/student/wallet", icon: Wallet },
      { title: "Earnings", description: "Track your GIG earnings.", path: "/student/earnings", icon: TrendingUp },
      { title: "Transactions", description: "View your financial history.", path: "/student/transactions", icon: CreditCard },
      { title: "Withdrawals", description: "Manage withdrawal requests.", path: "/student/withdrawals", icon: Banknote },
    ],
  },
];

function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);

  const [verification, setVerification] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [verificationError, setVerificationError] = useState("");
  const [walletError, setWalletError] = useState("");
  const [notificationError, setNotificationError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    const results = await Promise.allSettled([
      api.get(API_ENDPOINTS.STUDENT.VERIFICATION),
      api.get("/wallet/"),
      api.get("/notifications/"),
    ]);

    const [verificationResult, walletResult, notificationResult] = results;

    if (verificationResult.status === "fulfilled") {
      setVerification(verificationResult.value.data?.data ?? null);
      setVerificationError("");
    } else {
      setVerificationError(
        verificationResult.reason?.response?.data?.message ||
        verificationResult.reason?.response?.data?.detail ||
        "Unable to load verification status."
      );
    }

    if (walletResult.status === "fulfilled") {
      setWallet(walletResult.value.data?.data ?? null);
      setWalletError("");
    } else {
      setWalletError("Unable to load wallet information.");
    }

    if (notificationResult.status === "fulfilled") {
      setUnreadCount(notificationResult.value.data?.unread_count || 0);
      setNotificationError("");
    } else {
      setNotificationError("Unable to load notifications.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const status = verification?.status || "NOT_SUBMITTED";
  const statusConfig =
    STATUS_CONFIG[status] || STATUS_CONFIG.NOT_SUBMITTED;

  const quickStats = [
    {
      title: "Available Balance",
      value: wallet ? CURRENCY(wallet.available_balance) : "—",
      subtitle: "Ready to withdraw",
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-600",
      path: "/student/wallet",
      error: walletError,
    },
    {
      title: "Pending Balance",
      value: wallet ? CURRENCY(wallet.pending_balance) : "—",
      subtitle: "Earnings awaiting release",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      path: "/student/earnings",
      error: walletError,
    },
    {
      title: "Total Earned",
      value: wallet ? CURRENCY(wallet.total_earned) : "—",
      subtitle: "Lifetime earnings",
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
      path: "/student/earnings",
      error: walletError,
    },
    {
      title: "Unread Notifications",
      value: notificationError ? "—" : unreadCount,
      subtitle: "Updates waiting for you",
      icon: Bell,
      color: "bg-purple-50 text-purple-600",
      path: "/student/notifications",
      error: notificationError,
    },
  ];

  const firstName =
    user?.first_name || user?.username || "Student";

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">

      {/* Welcome Header */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-lime-300">
              ReachKet Student Workspace
            </p>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Manage your student profile, discover GIG opportunities,
              track your work and monitor your earnings from one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/student/gigs"
                className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-lime-200"
              >
                Explore GIGs <ArrowRight size={17} />
              </Link>

              <Link
                to="/student/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                My Profile
              </Link>
            </div>
          </div>

          <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 md:flex">
            <GraduationCap size={65} className="text-lime-300" />
          </div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl" />
      </section>

      {/* Dashboard Refresh */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your account activity at a glance.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.title}
              to={stat.path}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    {loading ? "..." : stat.value}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {stat.error || stat.subtitle}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end text-xs font-semibold text-slate-400 transition group-hover:text-indigo-600">
                View details <ArrowRight size={14} className="ml-1" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* University Verification */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                University Verification
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your current student verification progress.
              </p>
            </div>
          </div>

          {!loading && (
            <span className={`w-fit rounded-full border px-3 py-1.5 text-sm font-semibold ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          )}
        </div>

        {loading ? (
          <p className="mt-5 text-sm text-slate-500">
            Loading verification status...
          </p>
        ) : verificationError ? (
          <div role="alert" className="mt-5 flex items-center gap-2 text-sm text-red-600">
            <AlertCircle size={17} />
            {verificationError}
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {statusConfig.description}
            </p>

            {verification?.university_name && (
              <p className="mt-3 text-sm text-slate-700">
                <strong>University:</strong> {verification.university_name}
              </p>
            )}

            {verification?.department && (
              <p className="mt-1 text-sm text-slate-700">
                <strong>Department:</strong> {verification.department}
              </p>
            )}

            {verification?.rejection_reason && (
              <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">
                  Admin Feedback
                </p>
                <p className="mt-1 text-sm text-red-700">
                  {verification.rejection_reason}
                </p>
              </div>
            )}
          </>
        )}

        <Link
          to="/student/verification"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          {status === "APPROVED"
            ? "View verification"
            : status === "NOT_SUBMITTED"
              ? "Submit verification"
              : "Manage verification"}
          <ArrowRight size={16} />
        </Link>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Quickly access your most-used student features.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Explore Opportunities", path: "/student/gigs", icon: BriefcaseBusiness, color: "text-blue-600 bg-blue-50" },
            { title: "Update My Profile", path: "/student/profile", icon: UserRound, color: "text-purple-600 bg-purple-50" },
            { title: "Check My Applications", path: "/student/applications", icon: FileText, color: "text-amber-600 bg-amber-50" },
            { title: "View My Earnings", path: "/student/earnings", icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.path}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
              >
                <div className={`rounded-xl p-3 ${action.color}`}>
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {action.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Open feature
                  </p>
                </div>

                <ArrowRight size={17} className="shrink-0 text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* All Student Modules */}
      {MODULE_GROUPS.map((group) => (
        <section key={group.title}>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              {group.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {group.description}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="rounded-xl bg-slate-100 p-3 text-slate-600 transition group-hover:bg-indigo-50 group-hover:text-indigo-600">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-slate-500">
                      {item.description}
                    </p>

                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                      Open page
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {/* Notifications & Support */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Link
          to="/student/notifications"
          className="flex items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 transition hover:bg-indigo-50"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
              <Bell size={24} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Notifications
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {notificationError
                  ? notificationError
                  : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
              </p>
            </div>
          </div>

          <ArrowRight size={20} className="shrink-0 text-indigo-600" />
        </Link>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <LifeBuoy size={24} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Account & Support
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage your account and get assistance.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <Link
              to="/student/settings"
              title="Settings"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            >
              <Settings size={19} />
            </Link>

            <Link
              to="/student/support"
              title="Help & Support"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            >
              <LifeBuoy size={19} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer note */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={21} className="mt-0.5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="font-semibold text-slate-800">
              Keep your student profile up to date
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Complete your profile and university verification to access
              eligible student opportunities on ReachKet.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default StudentDashboard;
