
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Check,
  Clock,
  RefreshCw,
  Inbox,
  AlertCircle,
} from "lucide-react";
import api from "../../api/axios";

function StudentNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications/");
      const result = response.data;

      if (result.success) {
        setNotifications(result.data || []);
        setUnreadCount(result.unread_count || 0);
      } else {
        setError("Unable to load notifications.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (notificationId) => {
    try {
      setProcessingId(notificationId);

      await api.post(`/notifications/${notificationId}/read/`);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId
            ? { ...item, is_read: true, read_at: new Date().toISOString() }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not mark notification as read."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      await api.post("/notifications/mark-all-read/");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
          read_at: item.read_at || new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not mark all notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const filteredNotifications =
    activeFilter === "UNREAD"
      ? notifications.filter((item) => !item.is_read)
      : notifications;

  const formatDate = (date) => {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return value.toLocaleString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getTypeLabel = (type) => {
    const labels = {
      APPLICATION: "Application",
      APPLICATION_UPDATE: "Application Update",
      SHORTLIST: "Shortlist",
      HIRED: "Hiring",
      CONTRACT: "Contract",
      SUBMISSION: "Work Submission",
      REVISION: "Revision",
      APPROVED: "Approved",
      COMPLETED: "Completed",
      PAYMENT: "Payment",
      SYSTEM: "System",
    };

    return labels[type] || (type || "Notification").replaceAll("_", " ");
  };

  const handleNotificationClick = (item) => {
    if (!item.is_read) {
      markAsRead(item.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <Bell size={17} />
              Student Workspace
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Notifications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Stay updated with your applications, work and account activities.
            </p>
          </div>

          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Notifications
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {notifications.length}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Bell size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Unread Notifications
                </p>
                <p className="mt-2 text-3xl font-bold text-indigo-600">
                  {unreadCount}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and actions */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            {["ALL", "UNREAD"].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeFilter === filter
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {filter === "ALL" ? "All" : `Unread (${unreadCount})`}
              </button>
            ))}
          </div>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || markingAll}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={17} />
            {markingAll ? "Updating..." : "Mark all as read"}
          </button>
        </div>

        {/* Notification List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw size={30} className="animate-spin text-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <AlertCircle size={35} className="text-red-500" />
              <p className="mt-3 font-semibold text-slate-800">{error}</p>
              <button
                onClick={fetchNotifications}
                className="mt-4 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
              <div className="rounded-full bg-slate-100 p-5">
                <Inbox size={35} className="text-slate-400" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-800">
                {activeFilter === "UNREAD"
                  ? "No unread notifications"
                  : "No notifications yet"}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {activeFilter === "UNREAD"
                  ? "You're all caught up. There are no unread notifications."
                  : "When something happens in your account, your notifications will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={`flex gap-4 p-5 transition hover:bg-slate-50 ${
                    !item.is_read ? "bg-indigo-50/40" : "bg-white"
                  }`}
                >
                  <div
                    className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      item.is_read
                        ? "bg-slate-100 text-slate-500"
                        : "bg-indigo-100 text-indigo-600"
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
                        <span className="h-2 w-2 rounded-full bg-indigo-600" />
                      )}
                    </div>

                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {item.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-600">
                        {getTypeLabel(item.notification_type)}
                      </span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  </div>

                  {!item.is_read && (
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        markAsRead(item.id);
                      }}
                      disabled={processingId === item.id}
                      title="Mark as read"
                      className="flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-40"
                    >
                      {processingId === item.id ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Check size={19} />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Showing {filteredNotifications.length} of {notifications.length} notifications
        </p>
      </div>
    </div>
  );
}

export default StudentNotifications;
