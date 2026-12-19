
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  CreditCard,
  CalendarDays,
  Package,
  CheckCircle2,
  Clock3,
  XCircle,
  AlertCircle,
  Users,
  BriefcaseBusiness,
  UserCheck,
  HardDrive,
  History,
  TrendingUp,
  LoaderCircle,
} from "lucide-react";
import api from "../../api/axios";

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAmount = (value) => {
  const amount = Number(value);

  if (Number.isNaN(amount)) return "N/A";

  return `৳${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getStatusStyle = (status) => {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return "bg-green-100 text-green-700";

    case "PENDING":
      return "bg-yellow-100 text-yellow-700";

    case "EXPIRED":
      return "bg-gray-100 text-gray-600";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-blue-100 text-blue-700";
  }
};

const getStatusIcon = (status) => {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return <CheckCircle2 size={15} />;

    case "PENDING":
      return <Clock3 size={15} />;

    case "EXPIRED":
      return <XCircle size={15} />;

    case "CANCELLED":
      return <XCircle size={15} />;

    default:
      return <AlertCircle size={15} />;
  }
};

const getRemainingDays = (endDate) => {
  if (!endDate) return null;

  const end = new Date(endDate);

  if (Number.isNaN(end.getTime())) return null;

  const difference = end.getTime() - Date.now();

  return Math.max(0, Math.ceil(difference / (1000 * 60 * 60 * 24)));
};

function UsageItem({ title, used, limit, icon: Icon, unit = "" }) {
  const isUnlimited = limit === null || limit === undefined;
  const safeLimit = Number(limit);
  const safeUsed = Number(used || 0);

  const percentage =
    isUnlimited || safeLimit <= 0
      ? 0
      : Math.min(100, (safeUsed / safeLimit) * 100);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <Icon size={18} />
          </div>

          <span className="text-sm font-semibold text-gray-700">
            {title}
          </span>
        </div>

        <span className="text-sm font-bold text-gray-800">
          {isUnlimited
            ? `${safeUsed.toLocaleString()} / Unlimited`
            : `${safeUsed.toLocaleString()} / ${safeLimit.toLocaleString()}${unit}`}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {isUnlimited
          ? "Unlimited quota"
          : `${Math.max(0, safeLimit - safeUsed).toLocaleString()}${unit} remaining`}
      </p>
    </div>
  );
}

export default function MySubscription() {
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
          "Unable to load subscription information. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const currentSubscription = useMemo(() => {
    const now = Date.now();

    const activeSubscriptions = subscriptions.filter((item) => {
      const start = item.start_at
        ? new Date(item.start_at).getTime()
        : 0;

      const end = item.end_at
        ? new Date(item.end_at).getTime()
        : Infinity;

      return (
        item.status?.toUpperCase() === "ACTIVE" &&
        start <= now &&
        end > now
      );
    });

    return activeSubscriptions.sort((a, b) => {
      return new Date(b.end_at).getTime() - new Date(a.end_at).getTime();
    })[0] || null;
  }, [subscriptions]);

  const remainingDays = currentSubscription
    ? getRemainingDays(currentSubscription.end_at)
    : null;

  const sortedHistory = useMemo(() => {
    return [...subscriptions].sort((a, b) => {
      return (
        new Date(b.created_at || b.start_at).getTime() -
        new Date(a.created_at || a.start_at).getTime()
      );
    });
  }, [subscriptions]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading subscription details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Subscription
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your subscription, billing period and package history.
          </p>
        </div>

        <button
          onClick={() => fetchSubscriptions(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>

            <button
              onClick={() => fetchSubscriptions(true)}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {!error && (
        <>
          {/* Current Subscription */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-indigo-600" />
              <h2 className="text-lg font-bold text-gray-900">
                Current Subscription
              </h2>
            </div>

            {currentSubscription ? (
              <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm text-indigo-100">
                      Your Active Package
                    </p>

                    <h3 className="mt-1 text-2xl font-bold">
                      {currentSubscription.package_name || "Package"}
                    </h3>

                    <p className="mt-1 text-sm text-indigo-100">
                      Subscription #{currentSubscription.id}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-sm font-semibold">
                      <CheckCircle2 size={15} />
                      Active
                    </span>

                    <p className="text-2xl font-bold">
                      {formatAmount(currentSubscription.package_price)}
                      <span className="text-sm font-medium text-indigo-100">
                        {" "}
                        / {currentSubscription.billing_cycle}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <CalendarDays size={17} />
                      <span className="text-xs font-medium">
                        Subscription Start
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-gray-900">
                      {formatDate(currentSubscription.start_at)}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <CalendarDays size={17} />
                      <span className="text-xs font-medium">
                        Subscription End
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-gray-900">
                      {formatDate(currentSubscription.end_at)}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Package size={17} />
                      <span className="text-xs font-medium">
                        Package ID
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-gray-900">
                      #{currentSubscription.package}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Clock3 size={17} />
                      <span className="text-xs font-medium">
                        Remaining Time
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-indigo-600">
                      {remainingDays === null
                        ? "N/A"
                        : remainingDays === 0
                          ? "Expires today"
                          : `${remainingDays} days left`}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 bg-indigo-50/60 px-6 py-4">
                  <p className="text-sm text-indigo-800">
                    Your subscription is currently active. Your package
                    benefits and quota are available according to the
                    subscription limits.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
                <Package
                  size={38}
                  className="mx-auto text-gray-400"
                />

                <h3 className="mt-3 font-bold text-gray-800">
                  No Active Subscription
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  You currently do not have an active subscription.
                </p>
              </div>
            )}
          </section>

          {/* Quota Overview */}
          {currentSubscription && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-600" />

                <h2 className="text-lg font-bold text-gray-900">
                  Subscription Usage
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <UsageItem
                  title="GIGs"
                  used={currentSubscription.gigs_used}
                  limit={currentSubscription.gig_limit}
                  icon={BriefcaseBusiness}
                />

                <UsageItem
                  title="Applicants"
                  used={currentSubscription.applicants_used}
                  limit={currentSubscription.applicant_limit}
                  icon={Users}
                />

                <UsageItem
                  title="Student Selection"
                  used={currentSubscription.students_selected}
                  limit={currentSubscription.student_selection_limit}
                  icon={UserCheck}
                />

                <UsageItem
                  title="Campaigns"
                  used={currentSubscription.campaigns_used}
                  limit={currentSubscription.campaign_limit}
                  icon={TrendingUp}
                />

                <UsageItem
                  title="Storage"
                  used={currentSubscription.storage_used_mb}
                  limit={currentSubscription.storage_limit_mb}
                  icon={HardDrive}
                  unit=" MB"
                />
              </div>
            </section>
          )}

          {/* Subscription History */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <History size={20} className="text-indigo-600" />

              <h2 className="text-lg font-bold text-gray-900">
                Subscription History
              </h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <div>
                  <h3 className="font-bold text-gray-900">
                    All Subscriptions
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Your current and previous subscription records.
                  </p>
                </div>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  {subscriptions.length} Records
                </span>
              </div>

              {sortedHistory.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">
                  No subscription history found.
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-5 py-4 font-semibold">
                            Subscription
                          </th>

                          <th className="px-5 py-4 font-semibold">
                            Package
                          </th>

                          <th className="px-5 py-4 font-semibold">
                            Price
                          </th>

                          <th className="px-5 py-4 font-semibold">
                            Start Date
                          </th>

                          <th className="px-5 py-4 font-semibold">
                            End Date
                          </th>

                          <th className="px-5 py-4 font-semibold">
                            Status
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {sortedHistory.map((item) => (
                          <tr
                            key={item.id}
                            className="transition hover:bg-gray-50"
                          >
                            <td className="px-5 py-4">
                              <span className="font-bold text-gray-900">
                                #{item.id}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm font-semibold text-gray-800">
                                {item.package_name || "N/A"}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Package #{item.package}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm font-bold text-gray-800">
                                {formatAmount(item.package_price)}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {item.billing_cycle || "N/A"}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-sm text-gray-600">
                              {formatDate(item.start_at)}
                            </td>

                            <td className="px-5 py-4 text-sm text-gray-600">
                              {formatDate(item.end_at)}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                              >
                                {getStatusIcon(item.status)}
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="space-y-3 p-4 md:hidden">
                    {sortedHistory.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-gray-200 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-gray-500">
                              Subscription #{item.id}
                            </p>

                            <h4 className="mt-1 font-bold text-gray-900">
                              {item.package_name || "Package"}
                            </h4>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                          >
                            {getStatusIcon(item.status)}
                            {item.status}
                          </span>
                        </div>

                        <p className="mt-3 text-lg font-bold text-gray-900">
                          {formatAmount(item.package_price)}
                          <span className="ml-1 text-xs font-medium text-gray-500">
                            / {item.billing_cycle}
                          </span>
                        </p>

                        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">
                          <div>
                            <p className="text-xs text-gray-500">
                              Start Date
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-700">
                              {formatDate(item.start_at)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-500">
                              End Date
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-700">
                              {formatDate(item.end_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Footer Information */}
          {currentSubscription && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-blue-600"
                />

                <div>
                  <h3 className="text-sm font-bold text-blue-900">
                    Subscription Information
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-blue-800">
                    Your subscription usage is based on the quota assigned
                    to this subscription. Previous subscription records
                    are displayed separately for your reference.
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
