
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  BriefcaseBusiness,
  Users,
  UserCheck,
  Megaphone,
  HardDrive,
  CreditCard,
  Info,
} from "lucide-react";

import api from "../../api/axios";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatPrice = (price) => {
  if (price === null || price === undefined) return "N/A";

  return `৳${Number(price).toLocaleString("en-BD")}`;
};

const getRemaining = (limit, used) => {
  if (limit === null || limit === undefined) return null;

  return Math.max(Number(limit) - Number(used || 0), 0);
};

const getUsagePercentage = (limit, used) => {
  if (!limit || Number(limit) <= 0) return 0;

  return Math.min((Number(used || 0) / Number(limit)) * 100, 100);
};

const getStatusConfig = (status) => {
  const configs = {
    ACTIVE: {
      label: "Active",
      icon: CheckCircle2,
      className: "bg-green-100 text-green-700",
    },
    PENDING: {
      label: "Pending Payment",
      icon: Clock,
      className: "bg-yellow-100 text-yellow-700",
    },
    EXPIRED: {
      label: "Expired",
      icon: XCircle,
      className: "bg-red-100 text-red-700",
    },
    CANCELLED: {
      label: "Cancelled",
      icon: XCircle,
      className: "bg-gray-100 text-gray-700",
    },
  };

  return (
    configs[status] || {
      label: status || "Unknown",
      icon: Info,
      className: "bg-gray-100 text-gray-700",
    }
  );
};

function UsageCard({ title, icon: Icon, used, limit, unit = "" }) {
  const remaining = getRemaining(limit, used);
  const percentage = getUsagePercentage(limit, used);

  const isUnlimited = limit === null || limit === undefined;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="rounded-lg bg-blue-50 p-3">
          <Icon size={21} className="text-blue-600" />
        </div>

        <span className="text-xs font-medium text-gray-500">
          {isUnlimited ? "Unlimited" : `${percentage.toFixed(0)}% Used`}
        </span>
      </div>

      <h3 className="mt-4 text-sm font-medium text-gray-500">
        {title}
      </h3>

      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-gray-900">
          {Number(used || 0).toLocaleString("en-BD")}
        </span>

        <span className="text-sm text-gray-500">
          / {isUnlimited ? "Unlimited" : Number(limit).toLocaleString("en-BD")} {unit}
        </span>
      </div>

      {!isUnlimited && (
        <>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-all ${
                percentage >= 90 ? "bg-red-500" : "bg-blue-600"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {remaining.toLocaleString("en-BD")} {unit} remaining
          </p>
        </>
      )}

      {isUnlimited && (
        <p className="mt-4 text-xs text-green-600">
          No usage limit
        </p>
      )}
    </div>
  );
}

export default function Packages() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchSubscriptions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/packages/brand/subscriptions/");

      const result = response.data?.data ?? response.data;

      const subscriptionList = Array.isArray(result)
        ? result
        : result?.results || [];

      setSubscriptions(subscriptionList);
    } catch (err) {
      console.error("Subscription fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your purchased package. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const now = new Date();

  const activeSubscription = subscriptions
    .filter((item) => {
      if (item.status !== "ACTIVE") return false;

      const start = item.start_at ? new Date(item.start_at) : null;
      const end = item.end_at ? new Date(item.end_at) : null;

      return (
        (!start || start <= now) &&
        (!end || end > now)
      );
    })
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
    )[0];

  const pendingSubscription = subscriptions
    .filter((item) => item.status === "PENDING")
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
    )[0];

  const expiredSubscription = subscriptions
    .filter((item) => item.status === "EXPIRED")
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
    )[0];

  const subscription =
    activeSubscription ||
    pendingSubscription ||
    expiredSubscription ||
    null;

  const packageName =
    subscription?.package_name ||
    subscription?.package_details?.name ||
    "Purchased Package";

  const packagePrice =
    subscription?.package_price ??
    subscription?.package_details?.price;

  const billingCycle =
    subscription?.billing_cycle ||
    subscription?.package_details?.billing_cycle;

  const statusConfig = getStatusConfig(subscription?.status);
  const StatusIcon = statusConfig.icon;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-blue-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading your package...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Package className="text-blue-600" size={25} />
            <h1 className="text-2xl font-bold text-gray-900">
              My Purchased Package
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            View your current package, subscription details and usage.
          </p>
        </div>

        <button
          onClick={() => fetchSubscriptions(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Something went wrong
            </p>
            <p className="mt-1 text-sm">{error}</p>

            <button
              onClick={() => fetchSubscriptions()}
              className="mt-2 text-sm font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* No Package */}
      {!error && !subscription && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <Package size={30} className="text-blue-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            No Purchased Package Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            You have not purchased any subscription package yet.
            Your purchased package details will appear here.
          </p>
        </div>
      )}

      {/* Package Information */}
      {subscription && (
        <>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Package size={20} />
                    <span className="text-sm font-medium">
                      Your Purchased Package
                    </span>
                  </div>

                  <h2 className="mt-3 text-3xl font-bold">
                    {packageName}
                  </h2>

                  {subscription.package_description && (
                    <p className="mt-2 max-w-xl text-sm text-blue-100">
                      {subscription.package_description}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${
                    subscription.status === "ACTIVE"
                      ? "bg-green-100 text-green-800"
                      : "bg-white/90 text-gray-800"
                  }`}
                >
                  <StatusIcon size={16} />
                  {statusConfig.label}
                </span>
              </div>

              <div className="mt-7 border-t border-white/20 pt-6">
                <p className="text-sm text-blue-100">
                  Package Price
                </p>

                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl font-bold">
                    {formatPrice(packagePrice)}
                  </span>

                  {billingCycle && (
                    <span className="text-sm text-blue-100">
                      / {billingCycle}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5">
                  <CalendarDays
                    size={20}
                    className="text-blue-600"
                  />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Subscription Start
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatDate(subscription.start_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-orange-50 p-2.5">
                  <Clock size={20} className="text-orange-600" />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Subscription End
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatDate(subscription.end_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-purple-50 p-2.5">
                  <CreditCard
                    size={20}
                    className="text-purple-600"
                  />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Subscription ID
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    #{subscription.id}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-green-50 p-2.5">
                  <Package size={20} className="text-green-600" />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Package ID
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    #{subscription.package}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quota Usage */}
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Package Usage & Quota
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Track your package limits and remaining quota.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <UsageCard
                title="GIGs"
                icon={BriefcaseBusiness}
                used={subscription.gigs_used}
                limit={subscription.gig_limit}
              />

              <UsageCard
                title="Applicants"
                icon={Users}
                used={subscription.applicants_used}
                limit={subscription.applicant_limit}
              />

              <UsageCard
                title="Student Selection"
                icon={UserCheck}
                used={subscription.students_selected}
                limit={subscription.student_selection_limit}
              />

              <UsageCard
                title="Campaigns"
                icon={Megaphone}
                used={subscription.campaigns_used}
                limit={subscription.campaign_limit}
              />

              <UsageCard
                title="Storage"
                icon={HardDrive}
                used={subscription.storage_used_mb}
                limit={subscription.storage_limit_mb}
                unit="MB"
              />
            </div>
          </div>

          {/* Information */}
          {subscription.status === "PENDING" && (
            <div className="flex items-start gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-yellow-800">
              <Clock size={20} className="mt-0.5 shrink-0" />

              <p className="text-sm">
                Your subscription is pending payment confirmation.
                Package benefits will be available after successful payment.
              </p>
            </div>
          )}

          {subscription.status === "ACTIVE" && (
            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" />

              <p className="text-sm">
                Your package is active. You can use the available quotas
                according to your subscription limits.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
