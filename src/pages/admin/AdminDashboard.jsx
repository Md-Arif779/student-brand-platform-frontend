
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  Wallet,
  CreditCard,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  LayoutDashboard,
  Activity,
  CircleDollarSign,
} from "lucide-react";
import api from "../../api/axios";

const formatNumber = (value) =>
  new Intl.NumberFormat("en-BD").format(Number(value || 0));

const formatCurrency = (value) => `৳${formatNumber(value)}`;

function SummaryCard({ title, value, subtitle, icon: Icon, theme, to }) {
  const themes = {
    blue: "from-blue-600 to-indigo-600",
    purple: "from-violet-600 to-purple-600",
    orange: "from-orange-500 to-amber-500",
    green: "from-emerald-500 to-teal-600",
  };

  return (
    <Link
      to={to}
      className="group relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
          themes[theme]
        }`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div
          className={`rounded-xl bg-gradient-to-br p-3 text-white shadow-lg ${
            themes[theme]
          }`}
        >
          <Icon size={23} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs font-semibold text-slate-500 group-hover:text-blue-600">
          View details
        </span>
        <ArrowUpRight
          size={17}
          className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600"
        />
      </div>
    </Link>
  );
}

function SectionCard({ title, subtitle, icon: Icon, to, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Icon size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">{title}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <Link
          to={to}
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          View all <ArrowRight size={15} />
        </Link>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

function StatRow({ label, value, color = "bg-blue-500", to }) {
  const content = (
    <div className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition hover:bg-slate-50">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <span className="text-sm text-slate-600">{label}</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-slate-900">
          {formatNumber(value)}
        </span>
        <ArrowUpRight size={14} className="text-slate-400" />
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

function MetricTile({ label, value, to, bg, color }) {
  return (
    <Link
      to={to}
      className={`rounded-xl p-4 transition hover:-translate-y-0.5 hover:shadow-md ${bg}`}
    >
      <p className={`text-xs font-semibold ${color}`}>{label}</p>
      <p className={`mt-2 text-2xl font-bold ${color}`}>
        {formatNumber(value)}
      </p>
      <div className="mt-2 flex justify-end">
        <ArrowUpRight size={16} className={color} />
      </div>
    </Link>
  );
}

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard/overview/");

      if (response.data?.success) {
        setDashboard(response.data.data);
      } else {
        setError(
          response.data?.message || "Unable to load dashboard information."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-blue-600" size={34} />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <AlertCircle className="text-red-600" size={28} />
        <h2 className="mt-3 font-bold text-red-800">
          Dashboard could not be loaded
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const {
    users,
    verifications,
    gigs,
    applications,
    payments,
    refunds,
    payouts,
  } = dashboard;

  const gigMetrics = [
    ["Published", gigs.published, "bg-emerald-50", "text-emerald-700"],
    ["Draft", gigs.draft, "bg-slate-100", "text-slate-700"],
    ["Submitted", gigs.submitted, "bg-blue-50", "text-blue-700"],
    ["Under Review", gigs.under_review, "bg-amber-50", "text-amber-700"],
    ["Approved", gigs.approved, "bg-green-50", "text-green-700"],
    ["Rejected", gigs.rejected, "bg-red-50", "text-red-700"],
    ["Changes Required", gigs.changes_required, "bg-orange-50", "text-orange-700"],
    ["Paused", gigs.paused, "bg-purple-50", "text-purple-700"],
    ["In Progress", gigs.in_progress, "bg-cyan-50", "text-cyan-700"],
    ["Completed", gigs.completed, "bg-teal-50", "text-teal-700"],
    ["Closed", gigs.closed, "bg-slate-100", "text-slate-700"],
    ["Pending Review", gigs.pending_review, "bg-yellow-50", "text-yellow-700"],
  ];

  return (
    <div className="space-y-7 pb-8">

      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-blue-400/10 blur-2xl" />
        <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-purple-400/10 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
              <LayoutDashboard size={17} />
              REACHKET ADMINISTRATION
            </div>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Monitor users, student verification, GIG activities and platform
              finances from one central workspace.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50 sm:self-center"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Platform Overview</h2>
            <p className="mt-1 text-xs text-slate-500">
              Main platform performance indicators
            </p>
          </div>
          <Activity size={20} className="text-blue-600" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Users"
            value={formatNumber(users.total)}
            subtitle={`${users.students} Students · ${users.brands} Brands`}
            icon={Users}
            theme="blue"
            to="/admin/users"
          />

          <SummaryCard
            title="Total GIGs"
            value={formatNumber(gigs.total)}
            subtitle={`${gigs.published} Published GIGs`}
            icon={BriefcaseBusiness}
            theme="purple"
            to="/admin/gigs"
          />

          <SummaryCard
            title="Applications"
            value={formatNumber(applications.total)}
            subtitle="Total submitted applications"
            icon={ClipboardList}
            theme="orange"
            to="/admin/applications"
          />

          <SummaryCard
            title="Net Revenue"
            value={formatCurrency(payments.net_revenue)}
            subtitle="After completed refunds"
            icon={TrendingUp}
            theme="green"
            to="/admin/payments"
          />
        </div>
      </div>

      {/* Users & Verification */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="User Management"
          subtitle="Platform accounts and registered profiles"
          icon={Users}
          to="/admin/users"
        >
          <div className="grid grid-cols-2 gap-3">
            <MetricTile
              label="Students"
              value={users.students}
              to="/admin/students"
              bg="bg-blue-50"
              color="text-blue-700"
            />
            <MetricTile
              label="Brands"
              value={users.brands}
              to="/admin/brands"
              bg="bg-purple-50"
              color="text-purple-700"
            />
            <MetricTile
              label="Administrators"
              value={users.admins}
              to="/admin/users"
              bg="bg-emerald-50"
              color="text-emerald-700"
            />
            <MetricTile
              label="Total Profiles"
              value={Number(users.student_profiles || 0) + Number(users.brand_profiles || 0)}
              to="/admin/users"
              bg="bg-orange-50"
              color="text-orange-700"
            />
          </div>
        </SectionCard>

        <SectionCard
          title="University Verification"
          subtitle="Student university verification status"
          icon={ShieldCheck}
          to="/admin/student-verifications"
        >
          <div className="mb-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
                <GraduationCap size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Total Verifications
                </p>
                <p className="text-xs text-slate-500">All submitted requests</p>
              </div>
            </div>
            <span className="text-2xl font-bold text-blue-700">
              {formatNumber(verifications.total)}
            </span>
          </div>

          <StatRow
            label="Approved"
            value={verifications.approved}
            color="bg-emerald-500"
            to="/admin/student-verifications"
          />
          <StatRow
            label="Pending"
            value={verifications.pending}
            color="bg-amber-500"
            to="/admin/student-verifications"
          />
          <StatRow
            label="Under Review"
            value={verifications.under_review}
            color="bg-blue-500"
            to="/admin/student-verifications"
          />
          <StatRow
            label="Rejected"
            value={verifications.rejected}
            color="bg-red-500"
            to="/admin/student-verifications"
          />
          <StatRow
            label="Resubmission Required"
            value={verifications.resubmit_required}
            color="bg-orange-500"
            to="/admin/student-verifications"
          />
        </SectionCard>
      </div>

      {/* GIG Management */}
      <SectionCard
        title="GIG Management"
        subtitle="Campaign distribution by current status"
        icon={BriefcaseBusiness}
        to="/admin/gigs"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {gigMetrics.map(([label, value, bg, color]) => (
            <MetricTile
              key={label}
              label={label}
              value={value}
              to="/admin/gigs"
              bg={bg}
              color={color}
            />
          ))}
        </div>
      </SectionCard>

      {/* Applications */}
      <SectionCard
        title="Application Management"
        subtitle="Student applications across platform GIGs"
        icon={ClipboardList}
        to="/admin/applications"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricTile
            label="Total Applications"
            value={applications.total}
            to="/admin/applications"
            bg="bg-blue-50"
            color="text-blue-700"
          />
          <MetricTile
            label="Application Workspace"
            value="Open"
            to="/admin/applications"
            bg="bg-purple-50"
            color="text-purple-700"
          />
          <MetricTile
            label="Manage Applications"
            value="View"
            to="/admin/applications"
            bg="bg-emerald-50"
            color="text-emerald-700"
          />
        </div>
      </SectionCard>

      {/* Finance */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Payment Overview"
          subtitle="Platform transactions and revenue"
          icon={CreditCard}
          to="/admin/payments"
        >
          <div className="mb-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-50">
              <CircleDollarSign size={19} />
              Gross Revenue
            </div>
            <p className="mt-2 text-3xl font-bold">
              {formatCurrency(payments.gross_revenue)}
            </p>
            <p className="mt-2 text-xs text-emerald-50">
              Net Revenue: {formatCurrency(payments.net_revenue)}
            </p>
          </div>

          <StatRow label="Total Transactions" value={payments.total} color="bg-slate-500" to="/admin/payments" />
          <StatRow label="Successful" value={payments.successful} color="bg-emerald-500" to="/admin/payments" />
          <StatRow label="Pending" value={payments.pending} color="bg-amber-500" to="/admin/payments" />
          <StatRow label="Failed" value={payments.failed} color="bg-red-500" to="/admin/payments" />
          <StatRow label="Cancelled" value={payments.cancelled} color="bg-slate-400" to="/admin/payments" />
          <StatRow label="Refunded Payments" value={payments.refunded} color="bg-purple-500" to="/admin/refunds" />
        </SectionCard>

        <SectionCard
          title="Refund Management"
          subtitle="Customer refund request overview"
          icon={RotateCcw}
          to="/admin/refunds"
        >
          <div className="mb-4 rounded-xl bg-purple-50 p-4">
            <p className="text-sm font-semibold text-purple-700">
              Total Refund Requests
            </p>
            <p className="mt-2 text-3xl font-bold text-purple-800">
              {formatNumber(refunds.total)}
            </p>
          </div>

          <StatRow label="Pending" value={refunds.pending} color="bg-amber-500" to="/admin/refunds" />
          <StatRow label="Approved" value={refunds.approved} color="bg-blue-500" to="/admin/refunds" />
          <StatRow label="Processing" value={refunds.processing} color="bg-purple-500" to="/admin/refunds" />
          <StatRow label="Completed" value={refunds.completed} color="bg-emerald-500" to="/admin/refunds" />
          <StatRow label="Rejected" value={refunds.rejected} color="bg-red-500" to="/admin/refunds" />
          <StatRow label="Failed" value={refunds.failed} color="bg-slate-500" to="/admin/refunds" />

          <div className="mt-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">Completed Refund Amount</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatCurrency(payments.completed_refunds)}
            </p>
          </div>
        </SectionCard>
      </div>

      {/* Payouts */}
      <SectionCard
        title="Student Payouts"
        subtitle="Contract earnings and withdrawal processing"
        icon={Wallet}
        to="/admin/payouts"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <MetricTile label="Total Payouts" value={payouts.total} to="/admin/payouts" bg="bg-slate-100" color="text-slate-700" />
          <MetricTile label="Pending" value={payouts.pending} to="/admin/payouts" bg="bg-amber-50" color="text-amber-700" />
          <MetricTile label="Processing" value={payouts.processing} to="/admin/payouts" bg="bg-blue-50" color="text-blue-700" />
          <MetricTile label="Completed" value={payouts.completed} to="/admin/payouts" bg="bg-emerald-50" color="text-emerald-700" />
          <MetricTile label="Approved" value={payouts.approved} to="/admin/payouts" bg="bg-purple-50" color="text-purple-700" />
          <MetricTile label="Failed" value={payouts.failed} to="/admin/payouts" bg="bg-red-50" color="text-red-700" />
          <MetricTile label="Rejected" value={payouts.rejected} to="/admin/payouts" bg="bg-slate-100" color="text-slate-700" />
        </div>
      </SectionCard>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              Platform dashboard is connected
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Statistics are retrieved from the ReachKet backend API.
            </p>
          </div>
        </div>

        <Link
          to="/admin/notifications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          Notification Center <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboard;
