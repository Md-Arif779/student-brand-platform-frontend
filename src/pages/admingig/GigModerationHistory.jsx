
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  History,
  Eye,
  X,
  Clock,
  User,
  FileText,
} from "lucide-react";
import api from "../../api/axios";

const actionStyles = {
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  UNDER_REVIEW: "bg-blue-100 text-blue-700",
  REQUEST_CHANGES: "bg-orange-100 text-orange-700",
  PUBLISHED: "bg-emerald-100 text-emerald-700",
  PAUSED: "bg-yellow-100 text-yellow-700",
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAction = (action) => {
  if (!action) return "Unknown";

  return action
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export default function GigModerationHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [gigId, setGigId] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [page, setPage] = useState(1);

  const pageSize = 10;

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (actionFilter !== "ALL") {
        params.action = actionFilter;
      }

      if (gigId.trim()) {
        params.gig_id = gigId.trim();
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const response = await api.get(
        "/admin/gig-moderation-history/",
        { params }
      );

      setHistory(response.data?.data || []);
      setPage(1);
    } catch (err) {
      console.error("Moderation history error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load GIG moderation history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [actionFilter]);

  const filteredHistory = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return history;

    return history.filter((item) =>
      [
        item.gig_title,
        item.brand_name,
        item.performed_by_email,
        item.note,
        item.action,
        item.gig_id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [history, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / pageSize)
  );

  const paginatedHistory = filteredHistory.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGigIdSearch = () => {
    fetchHistory();
  };

  const resetFilters = () => {
    setSearch("");
    setGigId("");
    setActionFilter("ALL");
    setPage(1);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-7 w-7 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              GIG Moderation History
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Track all administrative actions performed on GIG campaigns.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Activities</p>
            <History className="text-indigo-500" size={22} />
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {history.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Filtered Activities</p>
            <FileText className="text-blue-500" size={22} />
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {filteredHistory.length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search GIG, brand, admin..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Actions</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="REQUEST_CHANGES">Request Changes</option>
            <option value="PUBLISHED">Published</option>
            <option value="PAUSED">Paused</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={gigId}
              onChange={(e) => setGigId(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleGigIdSearch();
              }}
              placeholder="GIG ID"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            />

            <button
              onClick={handleGigIdSearch}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Search
            </button>

            <button
              onClick={resetFilters}
              title="Reset filters"
              className="rounded-lg border border-gray-300 px-3 text-gray-600 hover:bg-gray-50"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">GIG</th>
                <th className="px-5 py-4">Brand</th>
                <th className="px-5 py-4">Action</th>
                <th className="px-5 py-4">Performed By</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4 text-center">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                    Loading moderation history...
                  </td>
                </tr>
              ) : paginatedHistory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                    No moderation history found.
                  </td>
                </tr>
              ) : (
                paginatedHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {item.gig_title || "Untitled GIG"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        GIG #{item.gig_id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {item.brand_name || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          actionStyles[item.action] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {formatAction(item.action)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {item.performed_by_email || "System"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                      >
                        <Eye size={15} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filteredHistory.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, filteredHistory.length)} of{" "}
              {filteredHistory.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Moderation Activity Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  History record #{selectedItem.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-xs font-medium uppercase text-gray-500">
                  GIG
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedItem.gig_title || "Untitled GIG"}
                </p>
                <p className="text-sm text-gray-500">
                  GIG #{selectedItem.gig_id}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase text-gray-500">
                  Brand
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {selectedItem.brand_name || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase text-gray-500">
                  Action
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    actionStyles[selectedItem.action] ||
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {formatAction(selectedItem.action)}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase text-gray-500">
                    <User size={14} /> Performed By
                  </p>
                  <p className="mt-2 break-all text-sm text-gray-900">
                    {selectedItem.performed_by_email || "System"}
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase text-gray-500">
                    <Clock size={14} /> Date & Time
                  </p>
                  <p className="mt-2 text-sm text-gray-900">
                    {formatDate(selectedItem.created_at)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase text-gray-500">
                  Moderation Note
                </p>
                <div className="mt-2 rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selectedItem.note || "No moderation note was provided."}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 p-4">
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
