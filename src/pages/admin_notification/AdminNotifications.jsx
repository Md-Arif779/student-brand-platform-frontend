import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
  Inbox,
  AlertCircle,
  Clock,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/v1/notifications/";

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access")}`,
    "Content-Type": "application/json",
  });

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please login again."
            : "Unable to load notifications."
        );
      }

      const result = await response.json();

      setNotifications(result.data || []);
      setUnreadCount(result.unread_count || 0);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}${id}/read/`, {
        method: "POST",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Could not mark notification as read.");
      }

      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}mark-all-read/`, {
        method: "POST",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Could not mark all notifications as read.");
      }

      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "UNREAD") return !item.is_read;
    if (filter === "READ") return item.is_read;
    return true;
  });

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const getTypeColor = (type) => {
    const colors = {
      APPLICATION: "bg-blue-100 text-blue-700",
      SHORTLIST: "bg-green-100 text-green-700",
      REJECTION: "bg-red-100 text-red-700",
      HIRE: "bg-emerald-100 text-emerald-700",
      CONTRACT: "bg-purple-100 text-purple-700",
      SUBMISSION: "bg-orange-100 text-orange-700",
      REVISION: "bg-amber-100 text-amber-700",
      APPROVAL: "bg-green-100 text-green-700",
      COMPLETION: "bg-teal-100 text-teal-700",
      PAYMENT: "bg-indigo-100 text-indigo-700",
      PAYOUT: "bg-pink-100 text-pink-700",
      SYSTEM: "bg-gray-100 text-gray-700",
    };

    return colors[type] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                <Bell size={25} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Notifications
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Stay updated with your platform activities.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={fetchNotifications}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={17} />
              Mark all as read
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Notifications</p>
              <Bell className="text-blue-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {notifications.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Unread</p>
              <Inbox className="text-orange-500" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Read</p>
              <CheckCheck className="text-green-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {notifications.length - unreadCount}
            </p>
          </div>
        </div>

        {/* Notification List */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                All Notifications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your recent notifications.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {["ALL", "UNREAD", "READ"].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    filter === item
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {item === "ALL"
                    ? "All"
                    : item === "UNREAD"
                    ? "Unread"
                    : "Read"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="m-5 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <RefreshCw className="animate-spin text-blue-600" size={28} />
              <p className="mt-3 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="rounded-full bg-slate-100 p-5">
                <Inbox size={32} className="text-slate-400" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-800">
                No notifications found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {filter === "UNREAD"
                  ? "You are all caught up."
                  : "There are no notifications to display."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                    !item.is_read ? "bg-blue-50/40" : ""
                  }`}
                >
                  <div
                    className={`mt-1 rounded-full p-3 ${
                      item.is_read
                        ? "bg-slate-100 text-slate-500"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    <Bell size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {item.title}
                      </h3>

                      {!item.is_read && (
                        <span className="h-2 w-2 rounded-full bg-blue-600" />
                      )}

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getTypeColor(
                          item.notification_type
                        )}`}
                      >
                        {item.notification_type}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {item.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <Clock size={14} />
                      {formatDate(item.created_at)}
                      {item.related_object_type && (
                        <span>
                          · {item.related_object_type}
                          {item.related_object_id
                            ? ` #${item.related_object_id}`
                            : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  {!item.is_read && (
                    <button
                      onClick={() => markAsRead(item.id)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                    >
                      <Check size={16} />
                      Mark as read
                    </button>
                  )}

                  {item.is_read && (
                    <span className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-medium text-green-600">
                      <CheckCheck size={15} />
                      Read
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}