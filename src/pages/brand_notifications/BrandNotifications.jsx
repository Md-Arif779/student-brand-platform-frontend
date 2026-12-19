
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  BriefcaseBusiness,
  FileText,
  UserRound,
  Wallet,
  CreditCard,
  ShieldCheck,
  Info,
  Filter,
  Inbox,
} from "lucide-react";

import api from "../../api/axios";

const notificationConfig = {
  APPLICATION: {
    label: "Application",
    icon: UserRound,
    color: "bg-blue-100 text-blue-700",
  },
  SHORTLIST: {
    label: "Shortlisted",
    icon: Check,
    color: "bg-indigo-100 text-indigo-700",
  },
  REJECTION: {
    label: "Rejected",
    icon: AlertCircle,
    color: "bg-red-100 text-red-700",
  },
  HIRE: {
    label: "Hiring",
    icon: BriefcaseBusiness,
    color: "bg-green-100 text-green-700",
  },
  CONTRACT: {
    label: "Contract",
    icon: FileText,
    color: "bg-purple-100 text-purple-700",
  },
  SUBMISSION: {
    label: "Submission",
    icon: FileText,
    color: "bg-blue-100 text-blue-700",
  },
  REVISION: {
    label: "Revision",
    icon: RefreshCw,
    color: "bg-amber-100 text-amber-700",
  },
  APPROVAL: {
    label: "Approval",
    icon: CheckCheck,
    color: "bg-green-100 text-green-700",
  },
  COMPLETION: {
    label: "Completion",
    icon: ShieldCheck,
    color: "bg-emerald-100 text-emerald-700",
  },
  PAYMENT: {
    label: "Payment",
    icon: CreditCard,
    color: "bg-cyan-100 text-cyan-700",
  },
  PAYOUT: {
    label: "Payout",
    icon: Wallet,
    color: "bg-teal-100 text-teal-700",
  },
  SYSTEM: {
    label: "System",
    icon: Info,
    color: "bg-slate-100 text-slate-700",
  },
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.detail ||
  "Something went wrong. Please try again.";

export default function BrandNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch notifications
  const fetchNotifications = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const response = await api.get("/notifications/");
      const data = response.data;

      setNotifications(
        Array.isArray(data?.data) ? data.data : []
      );

      setUnreadCount(Number(data?.unread_count || 0));
      setTotalCount(Number(data?.count || 0));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    if (activeFilter === "UNREAD") {
      return notifications.filter((item) => !item.is_read);
    }

    if (activeFilter === "READ") {
      return notifications.filter((item) => item.is_read);
    }

    return notifications;
  }, [notifications, activeFilter]);

  // Mark one notification as read
  const handleMarkAsRead = async (notificationId) => {
    if (actionLoading !== null || !notificationId) return;

    const selectedNotification = notifications.find(
      (item) => item.id === notificationId
    );

    if (!selectedNotification || selectedNotification.is_read) {
      return;
    }

    try {
      setActionLoading(notificationId);
      setError("");
      setSuccessMessage("");

      const response = await api.post(
        `/notifications/${notificationId}/read/`
      );

      const updatedNotification = response.data?.data;

      if (updatedNotification) {
        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notificationId
              ? updatedNotification
              : item
          )
        );

        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      } else {
        await fetchNotifications(false);
      }

      // Immediately update sidebar unread badge
      window.dispatchEvent(
        new Event("notifications:updated")
      );

      setSuccessMessage("Notification marked as read.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    if (actionLoading !== null || unreadCount === 0) return;

    try {
      setActionLoading("all");
      setError("");
      setSuccessMessage("");

      await api.post("/notifications/mark-all-read/");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
          read_at: item.read_at || new Date().toISOString(),
        }))
      );

      setUnreadCount(0);

      // Immediately update sidebar unread badge
      window.dispatchEvent(
        new Event("notifications:updated")
      );

      setSuccessMessage("All notifications marked as read.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const filters = [
    {
      value: "ALL",
      label: "All",
      count: totalCount,
    },
    {
      value: "UNREAD",
      label: "Unread",
      count: unreadCount,
    },
    {
      value: "READ",
      label: "Read",
      count: Math.max(0, totalCount - unreadCount),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">
              Brand Portal / Workspace / Notifications
            </p>

            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  {unreadCount} Unread
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Stay updated with your campaigns, students, contracts and payments.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => fetchNotifications(false)}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || actionLoading !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === "all" ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <CheckCheck size={16} />
              )}
              Mark All as Read
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Notifications
              </p>
              <Bell size={20} className="text-indigo-600" />
            </div>

            <p className="mt-3 text-3xl font-bold text-slate-900">
              {totalCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Unread Notifications
              </p>
              <BellRing size={20} className="text-amber-600" />
            </div>

            <p className="mt-3 text-3xl font-bold text-amber-600">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Read Notifications
              </p>
              <CheckCheck size={20} className="text-green-600" />
            </div>

            <p className="mt-3 text-3xl font-bold text-green-600">
              {Math.max(0, totalCount - unreadCount)}
            </p>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCheck size={19} className="shrink-0" />
            <p>{successMessage}</p>
          </div>
        )}

        {/* Notification List */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* Filter Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-500" />
              <h2 className="font-bold text-slate-900">
                Recent Notifications
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    activeFilter === filter.value
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {filter.label}
                  <span className="ml-2 opacity-80">
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <LoaderCircle
                size={32}
                className="animate-spin text-indigo-600"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            /* Empty State */
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <Inbox size={30} className="text-slate-400" />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                {activeFilter === "UNREAD"
                  ? "No unread notifications"
                  : activeFilter === "READ"
                  ? "No read notifications"
                  : "No notifications yet"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {activeFilter === "UNREAD"
                  ? "You're all caught up."
                  : "Your notifications will appear here when there are updates."}
              </p>
            </div>
          ) : (
            /* Notification Items */
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((notification) => {
                const config =
                  notificationConfig[notification.notification_type] ||
                  notificationConfig.SYSTEM;

                const Icon = config.icon;

                return (
                  <div
                    key={notification.id}
                    className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                      !notification.is_read
                        ? "bg-indigo-50/40"
                        : ""
                    }`}
                  >
                    <div className="flex shrink-0 items-start gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${config.color}`}
                      >
                        <Icon size={21} />
                      </div>

                      <div className="min-w-0 sm:hidden">
                        <p className="break-words font-semibold text-slate-900">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(notification.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="hidden flex-wrap items-center gap-2 sm:flex">
                        <h3 className="break-words font-semibold text-slate-900">
                          {notification.title}
                        </h3>

                        {!notification.is_read && (
                          <span className="h-2 w-2 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${config.color}`}
                        >
                          {config.label}
                        </span>

                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={13} />
                          {formatDate(notification.created_at)}
                        </span>

                        {notification.related_object_type &&
                          notification.related_object_id && (
                            <span className="text-xs text-slate-400">
                              {notification.related_object_type} #
                              {notification.related_object_id}
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end">
                      {!notification.is_read ? (
                        <button
                          onClick={() =>
                            handleMarkAsRead(notification.id)
                          }
                          disabled={actionLoading !== null}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === notification.id ? (
                            <LoaderCircle
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Check size={14} />
                          )}

                          Mark as Read
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                          <CheckCheck size={15} />
                          Read
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer */}
          {!loading && filteredNotifications.length > 0 && (
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
              <p className="text-xs text-slate-500">
                Showing {filteredNotifications.length} of {totalCount} notifications
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
