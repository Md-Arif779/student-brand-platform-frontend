
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  Calendar,
  Building2,
  Tag,
  FileText,
} from "lucide-react";
import api from "../../api/axios";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.detail ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getBrandName = (gig) =>
  gig.brand_name ||
  gig.brand?.company_name ||
  gig.brand?.name ||
  "Unknown Brand";

const getCategoryName = (gig) =>
  gig.category_name || gig.category?.name || "Uncategorized";

const getBudget = (gig) => {
  const amount =
    gig.total_budget ??
    gig.budget ??
    gig.compensation_amount ??
    gig.total_compensation;

  if (amount === null || amount === undefined || amount === "") {
    return "Not specified";
  }

  return `${gig.currency || "BDT"} ${Number(amount).toLocaleString()}`;
};

export default function RejectedGigs() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedGig, setSelectedGig] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 10;

  const fetchRejectedGigs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/admin/gigs/");
      const responseData = response.data?.data;

      const allGigs = Array.isArray(responseData)
        ? responseData
        : responseData?.results ||
          response.data?.results ||
          [];

      setGigs(
        allGigs.filter(
          (gig) => String(gig.status || "").toUpperCase() === "REJECTED"
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRejectedGigs();
  }, [fetchRejectedGigs]);

  const filteredGigs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return gigs;

    return gigs.filter((gig) => {
      const searchable = [
        gig.id,
        gig.title,
        getBrandName(gig),
        getCategoryName(gig),
        gig.rejection_reason,
        gig.moderation_note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(keyword);
    });
  }, [gigs, search]);

  const totalPages = Math.max(1, Math.ceil(filteredGigs.length / PAGE_SIZE));

  const paginatedGigs = filteredGigs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  const openDetails = async (gigId) => {
    try {
      setDetailsLoading(true);
      setSelectedGig(null);

      const response = await api.get(`/admin/gigs/${gigId}/`);

      setSelectedGig(response.data?.data || response.data);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedGig(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Rejected GIGs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and track GIGs rejected during moderation.
          </p>
        </div>

        <button
          onClick={() => fetchRejectedGigs(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Rejected GIGs</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {gigs.length}
              </h2>
            </div>
            <div className="rounded-lg bg-red-50 p-3 text-red-600">
              <AlertCircle size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Search Results</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {filteredGigs.length}
              </h2>
            </div>
            <div className="rounded-lg bg-gray-100 p-3 text-gray-600">
              <Search size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by GIG title, ID, brand, category or rejection reason..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading rejected GIGs...
          </div>
        ) : paginatedGigs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <AlertCircle size={38} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No rejected GIGs found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Rejected GIGs will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">GIG</th>
                    <th className="px-5 py-4">Brand</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Budget</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedGigs.map((gig) => (
                    <tr key={gig.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {gig.title || "Untitled GIG"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          ID: #{gig.id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {getBrandName(gig)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {getCategoryName(gig)}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        {getBudget(gig)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                          REJECTED
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(gig.created_at)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openDetails(gig.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                {filteredGigs.length === 0
                  ? 0
                  : (page - 1) * PAGE_SIZE + 1}
                {" "}to{" "}
                {Math.min(page * PAGE_SIZE, filteredGigs.length)}
                {" "}of {filteredGigs.length} GIGs
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-sm text-gray-600">
                  {page} / {totalPages}
                </span>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      {(selectedGig || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Rejected GIG Details
                </h2>
                <p className="text-xs text-gray-500">
                  Review the submitted GIG information.
                </p>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-16 text-center text-gray-500">
                Loading details...
              </div>
            ) : selectedGig && (
              <div className="space-y-6 p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedGig.title || "Untitled GIG"}
                    </h3>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                      REJECTED
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    GIG ID: #{selectedGig.id}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-gray-200 p-4">
                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                      <Building2 size={16} />
                      <span className="text-xs font-medium uppercase">
                        Brand
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {getBrandName(selectedGig)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4">
                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                      <Tag size={16} />
                      <span className="text-xs font-medium uppercase">
                        Category
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {getCategoryName(selectedGig)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4">
                    <p className="mb-2 text-xs font-medium uppercase text-gray-500">
                      Budget
                    </p>
                    <p className="font-semibold text-gray-900">
                      {getBudget(selectedGig)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4">
                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                      <Calendar size={16} />
                      <span className="text-xs font-medium uppercase">
                        Created
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {formatDate(selectedGig.created_at)}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                    <FileText size={17} />
                    Description
                  </h4>
                  <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                    {selectedGig.description || "No description provided."}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-gray-900">
                    Rejection Reason
                  </h4>
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800">
                    {selectedGig.rejection_reason ||
                      selectedGig.moderation_note ||
                      selectedGig.admin_note ||
                      "No rejection reason was provided in the GIG details response."}
                  </div>
                </div>

                <div className="flex justify-end border-t border-gray-200 pt-4">
                  <button
                    onClick={closeDetails}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
