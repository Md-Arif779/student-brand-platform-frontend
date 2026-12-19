
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  CalendarDays,
  Package,
  Building2,
  Users,
  HardDrive,
  BriefcaseBusiness,
} from "lucide-react";
import api from "../../api/axios";

const statusStyles = {
  ACTIVE: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  EXPIRED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMoney = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

const formatStatus = (status) =>
  String(status || "UNKNOWN").replaceAll("_", " ");

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-800">
            {Number(value || 0).toLocaleString()}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function UsageItem({ label, used, limit, unit = "" }) {
  const hasLimit = limit !== null && limit !== undefined;
  const usedValue = Number(used || 0);
  const limitValue = Number(limit || 0);

  const percentage =
    hasLimit && limitValue > 0
      ? Math.min((usedValue / limitValue) * 100, 100)
      : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm text-gray-600">{label}</span>

        <span className="text-sm font-semibold text-gray-800">
          {usedValue.toLocaleString()}
          {" / "}
          {hasLimit ? limitValue.toLocaleString() : "Unlimited"}
          {unit}
        </span>
      </div>

      {hasLimit && limitValue > 0 ? (
        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>
      ) : (
        <div className="h-2 rounded-full bg-gray-100" />
      )}
    </div>
  );
}

function SubscriptionDetails({ subscription, onClose }) {
  if (!subscription) return null;

  const item = subscription;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Subscription Details
            </h2>
            <p className="text-sm text-gray-500">
              Subscription #{item.id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Brand</p>
              <p className="mt-1 font-semibold text-gray-800">
                {item.brand_name || "Unknown Brand"}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Brand ID: {item.brand ?? "—"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Package</p>
              <p className="mt-1 font-semibold text-gray-800">
                {item.package_name || "—"}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Package ID: {item.package ?? "—"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Subscription Price</p>
              <p className="mt-1 text-xl font-bold text-gray-800">
                {formatMoney(item.package_price)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {item.billing_cycle || "—"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Status</p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  statusStyles[item.status] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {formatStatus(item.status)}
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
              <CalendarDays size={18} />
              Subscription Period
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-4">
                <p className="text-xs text-gray-500">Start Date</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {formatDate(item.start_at)}
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-xs text-gray-500">End Date</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {formatDate(item.end_at)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-800">
              <Package size={18} />
              Quota Usage
            </h3>

            <div className="space-y-5 rounded-xl border p-4">
              <UsageItem
                label="GIGs"
                used={item.gigs_used}
                limit={item.gig_limit}
              />

              <UsageItem
                label="Applicants"
                used={item.applicants_used}
                limit={item.applicant_limit}
              />

              <UsageItem
                label="Student Selection"
                used={item.students_selected}
                limit={item.student_selection_limit}
              />

              <UsageItem
                label="Campaigns"
                used={item.campaigns_used}
                limit={item.campaign_limit}
              />

              <UsageItem
                label="Storage"
                used={item.storage_used_mb}
                limit={item.storage_limit_mb}
                unit=" MB"
              />
            </div>
          </div>

          <div className="grid gap-3 text-xs text-gray-500 sm:grid-cols-2">
            <p>Created: {formatDate(item.created_at)}</p>
            <p>Last Updated: {formatDate(item.updated_at)}</p>
          </div>
        </div>

        <div className="border-t px-6 py-4 text-right">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [statusCounts, setStatusCounts] = useState({
    total: 0,
    active: 0,
    pending: 0,
    expired: 0,
    cancelled: 0,
  });

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedSubscription, setSelectedSubscription] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/packages/admin/subscriptions/", {
        params: {
          status: statusFilter,
          search: search.trim(),
        },
      });

      const result = response.data;

      setSubscriptions(
        Array.isArray(result.data) ? result.data : []
      );

      if (result.status_counts) {
        setStatusCounts(result.status_counts);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load subscriptions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubscriptions();
    }, 350);

    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  const filteredSubscriptions = useMemo(
    () => subscriptions,
    [subscriptions]
  );

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Subscriptions
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor subscription plans purchased by brands.
          </p>
        </div>

        <button
          onClick={fetchSubscriptions}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Subscriptions"
          value={statusCounts.total}
          icon={CreditCard}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active"
          value={statusCounts.active}
          icon={CheckCircle}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Pending"
          value={statusCounts.pending}
          icon={Clock}
          color="bg-yellow-50 text-yellow-600"
        />

        <StatCard
          title="Expired"
          value={statusCounts.expired}
          icon={AlertCircle}
          color="bg-gray-100 text-gray-600"
        />

        <StatCard
          title="Cancelled"
          value={statusCounts.cancelled}
          icon={X}
          color="bg-red-50 text-red-600"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand or package..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-800">
              Subscription Records
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredSubscriptions.length} records found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading subscriptions...
          </div>
        ) : filteredSubscriptions.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard
              size={36}
              className="mx-auto mb-3 text-gray-300"
            />
            <p className="font-medium text-gray-700">
              No subscriptions found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Subscription</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Package</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Period</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredSubscriptions.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-700">
                      #{item.id}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Building2
                          size={17}
                          className="text-gray-400"
                        />
                        <div>
                          <p className="font-medium text-gray-800">
                            {item.brand_name || "Unknown Brand"}
                          </p>
                          <p className="text-xs text-gray-500">
                            Brand ID: {item.brand ?? "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {item.package_name || "—"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.billing_cycle || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {formatMoney(item.package_price)}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <p>{formatDate(item.start_at)}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        to {formatDate(item.end_at)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[item.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {formatStatus(item.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedSubscription(item)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100"
                      >
                        <Eye size={15} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSubscription && (
        <SubscriptionDetails
          subscription={selectedSubscription}
          onClose={() => setSelectedSubscription(null)}
        />
      )}
    </div>
  );
}
