
import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";
import api from "../../api/axios";

const formatNumber = (value) =>
  new Intl.NumberFormat("en-BD").format(Number(value || 0));

const formatCurrency = (value) =>
  `৳${formatNumber(value)}`;

function SummaryCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    pink: "bg-pink-50 text-pink-600",
    cyan: "bg-cyan-50 text-cyan-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        <div className={`rounded-xl p-3 ${colors[color] || colors.blue}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value, color = "bg-blue-500" }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <span className="text-sm text-slate-600">{label}</span>
      </div>
      <span className="text-sm font-semibold text-slate-900">
        {formatNumber(value)}
      </span>
    </div>
  );
}

function SectionCard({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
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
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-blue-600" size={30} />
          <p className="mt-3 text-sm text-slate-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <h2 className="font-semibold">Dashboard could not be loaded</h2>
        </div>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            ADMINISTRATION
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor users, campaigns, payments and platform activities.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {error}
        </div>
      )}

      {/* Main Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Users"
          value={formatNumber(users.total)}
          subtitle={`${users.students} Students · ${users.brands} Brands`}
          icon={Users}
          color="blue"
        />
        <SummaryCard
          title="Total GIGs"
          value={formatNumber(gigs.total)}
          subtitle={`${gigs.published} Published`}
          icon={BriefcaseBusiness}
          color="purple"
        />
        <SummaryCard
          title="Applications"
          value={formatNumber(applications.total)}
          subtitle="Total submitted applications"
          icon={ClipboardList}
          color="orange"
        />
        <SummaryCard
          title="Net Revenue"
          value={formatCurrency(payments.net_revenue)}
          subtitle="After completed refunds"
          icon={TrendingUp}
          color="green"
        />
      </div>

      {/* Users & Verification */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="User Management"
          subtitle="Registered platform accounts and profiles"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <GraduationCap size={17} />
                Students
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(users.students)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatNumber(users.student_profiles)} profiles
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Building2 size={17} />
                Brands
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(users.brands)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatNumber(users.brand_profiles)} profiles
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Administrators</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(users.admins)}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Accounts</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(users.total)}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="University Verification"
          subtitle="Student verification application status"
        >
          <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-blue-700">
              <ShieldCheck size={20} />
              <span className="text-sm font-medium">
                Total Verifications
              </span>
            </div>
            <span className="text-2xl font-bold text-blue-700">
              {formatNumber(verifications.total)}
            </span>
          </div>

          <StatRow
            label="Approved"
            value={verifications.approved}
            color="bg-emerald-500"
          />
          <StatRow
            label="Pending"
            value={verifications.pending}
            color="bg-amber-500"
          />
          <StatRow
            label="Under Review"
            value={verifications.under_review}
            color="bg-blue-500"
          />
          <StatRow
            label="Rejected"
            value={verifications.rejected}
            color="bg-red-500"
          />
          <StatRow
            label="Resubmission Required"
            value={verifications.resubmit_required}
            color="bg-orange-500"
          />

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-sm font-semibold text-slate-700">
              Awaiting Review
            </span>
            <span className="font-bold text-amber-600">
              {formatNumber(verifications.awaiting_review)}
            </span>
          </div>
        </SectionCard>
      </div>

      {/* GIG Overview */}
      <SectionCard
        title="GIG Management"
        subtitle="Campaign distribution by current status"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ["Published", gigs.published, "text-emerald-600", "bg-emerald-50"],
            ["Draft", gigs.draft, "text-slate-600", "bg-slate-100"],
            ["Submitted", gigs.submitted, "text-blue-600", "bg-blue-50"],
            ["Under Review", gigs.under_review, "text-amber-600", "bg-amber-50"],
            ["Approved", gigs.approved, "text-green-600", "bg-green-50"],
            ["Rejected", gigs.rejected, "text-red-600", "bg-red-50"],
            ["Changes Required", gigs.changes_required, "text-orange-600", "bg-orange-50"],
            ["Paused", gigs.paused, "text-purple-600", "bg-purple-50"],
            ["In Progress", gigs.in_progress, "text-cyan-600", "bg-cyan-50"],
            ["Completed", gigs.completed, "text-emerald-700", "bg-emerald-50"],
            ["Closed", gigs.closed, "text-slate-600", "bg-slate-100"],
            ["Pending Review", gigs.pending_review, "text-amber-700", "bg-amber-50"],
          ].map(([label, value, textColor, bgColor]) => (
            <div key={label} className={`rounded-lg p-4 ${bgColor}`}>
              <p className={`text-xs font-medium ${textColor}`}>{label}</p>
              <p className={`mt-2 text-2xl font-bold ${textColor}`}>
                {formatNumber(value)}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Finance */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Payment Overview"
          subtitle="Platform payment transactions and revenue"
        >
          <div className="mb-4 rounded-lg bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <Wallet size={18} />
              Gross Revenue
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatCurrency(payments.gross_revenue)}
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Net Revenue: {formatCurrency(payments.net_revenue)}
            </p>
          </div>

          <StatRow
            label="Total Transactions"
            value={payments.total}
            color="bg-slate-500"
          />
          <StatRow
            label="Successful"
            value={payments.successful}
            color="bg-emerald-500"
          />
          <StatRow
            label="Pending"
            value={payments.pending}
            color="bg-amber-500"
          />
          <StatRow
            label="Failed"
            value={payments.failed}
            color="bg-red-500"
          />
          <StatRow
            label="Cancelled"
            value={payments.cancelled}
            color="bg-slate-400"
          />
          <StatRow
            label="Refunded Payments"
            value={payments.refunded}
            color="bg-purple-500"
          />
        </SectionCard>

        <SectionCard
          title="Refund Management"
          subtitle="Customer refund request status"
        >
          <div className="mb-4 flex items-center justify-between rounded-lg bg-purple-50 p-4">
            <div className="flex items-center gap-2 text-purple-700">
              <RotateCcw size={19} />
              <span className="text-sm font-medium">Total Refunds</span>
            </div>
            <span className="text-2xl font-bold text-purple-700">
              {formatNumber(refunds.total)}
            </span>
          </div>

          <StatRow
            label="Pending"
            value={refunds.pending}
            color="bg-amber-500"
          />
          <StatRow
            label="Approved"
            value={refunds.approved}
            color="bg-blue-500"
          />
          <StatRow
            label="Processing"
            value={refunds.processing}
            color="bg-purple-500"
          />
          <StatRow
            label="Completed"
            value={refunds.completed}
            color="bg-emerald-500"
          />
          <StatRow
            label="Rejected"
            value={refunds.rejected}
            color="bg-red-500"
          />
          <StatRow
            label="Failed"
            value={refunds.failed}
            color="bg-slate-500"
          />

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-sm font-semibold text-slate-700">
              Completed Refund Amount
            </span>
            <span className="font-bold text-slate-900">
              {formatCurrency(payments.completed_refunds)}
            </span>
          </div>
        </SectionCard>
      </div>

      {/* Payouts */}
      <SectionCard
        title="Student Payouts"
        subtitle="Contract payment and withdrawal processing overview"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total Payouts", payouts.total, "bg-slate-100", "text-slate-700"],
            ["Pending", payouts.pending, "bg-amber-50", "text-amber-700"],
            ["Processing", payouts.processing, "bg-blue-50", "text-blue-700"],
            ["Completed", payouts.completed, "bg-emerald-50", "text-emerald-700"],
            ["Approved", payouts.approved, "bg-purple-50", "text-purple-700"],
            ["Failed", payouts.failed, "bg-red-50", "text-red-700"],
            ["Rejected", payouts.rejected, "bg-slate-100", "text-slate-700"],
          ].map(([label, value, bgColor, textColor]) => (
            <div key={label} className={`rounded-lg p-4 ${bgColor}`}>
              <p className={`text-xs font-medium ${textColor}`}>{label}</p>
              <p className={`mt-2 text-2xl font-bold ${textColor}`}>
                {formatNumber(value)}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Footer note */}
      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <CheckCircle2 className="mt-0.5 text-emerald-600" size={18} />
        <div>
          <p className="text-sm font-medium text-slate-800">
            Dashboard data loaded from the platform API
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Use Refresh to retrieve the latest platform statistics.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
