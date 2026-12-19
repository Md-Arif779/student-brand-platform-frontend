
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  PauseCircle,
  Building2,
  CalendarDays,
  FileText,
  Users,
  Wallet,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import api from "../../api/axios";

const formatDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getBrandName = (gig) =>
  gig.brand_name ||
  gig.company_name ||
  gig.brand?.company_name ||
  "Brand information unavailable";

const getCategoryName = (gig) =>
  gig.category_name || gig.category?.name || "Uncategorized";

const getBudget = (gig) => {
  const amount =
    gig.total_budget ??
    gig.per_student_compensation ??
    gig.compensation_amount ??
    gig.budget;

  if (amount === null || amount === undefined || amount === "") {
    return "Not specified";
  }

  const number = Number(amount);
  return `${gig.currency || "BDT"} ${
    Number.isNaN(number) ? amount : number.toLocaleString("en-BD")
  }`;
};

function StatusBadge() {
  return (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
      PUBLISHED
    </span>
  );
}

export default function PublishedGigs() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedGig, setSelectedGig] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pauseNote, setPauseNote] = useState("");
  const [showPauseForm, setShowPauseForm] = useState(false);

  const fetchPublishedGigs = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/admin/gigs/");
      const data = response.data?.data;

      const allGigs = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      setGigs(allGigs.filter((gig) => gig.status === "PUBLISHED"));
    } catch (err) {
      console.error("Published GIG loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load published GIGs."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPublishedGigs();
  }, [fetchPublishedGigs]);

  const filteredGigs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return gigs;

    return gigs.filter((gig) => {
      const brand = getBrandName(gig).toLowerCase();
      const category = getCategoryName(gig).toLowerCase();

      return (
        String(gig.id).includes(keyword) ||
        (gig.title || "").toLowerCase().includes(keyword) ||
        brand.includes(keyword) ||
        category.includes(keyword)
      );
    });
  }, [gigs, search]);

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      setSelectedGig(null);
      setShowPauseForm(false);
      setPauseNote("");

      const response = await api.get(`/admin/gigs/${id}/`);
      setSelectedGig(response.data?.data || null);
    } catch (err) {
      console.error("GIG detail error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to load GIG details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const pauseGig = async () => {
    if (!selectedGig?.id) return;

    if (!pauseNote.trim()) {
      alert("Please provide a reason for pausing this GIG.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to pause this published GIG?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await api.post(
        `/admin/gigs/${selectedGig.id}/pause/`,
        { note: pauseNote.trim() }
      );

      setSelectedGig(response.data?.data || null);
      setPauseNote("");
      setShowPauseForm(false);

      await fetchPublishedGigs(true);

      alert(
        response.data?.message ||
          "GIG paused successfully."
      );
    } catch (err) {
      console.error("Pause GIG error:", err);

      alert(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to pause this GIG."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedGig(null);
    setShowPauseForm(false);
    setPauseNote("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Published GIGs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor live campaigns currently available on the platform.
          </p>
        </div>

        <button
          onClick={() => fetchPublishedGigs(true)}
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
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Published GIGs</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {gigs.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <CheckCircle size={23} className="text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Filtered Results</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {filteredGigs.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3">
              <FileText size={23} className="text-blue-600" />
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by GIG title, ID, brand or category..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <p className="mt-3 text-sm text-gray-500">
          Showing {filteredGigs.length} of {gigs.length} published GIGs
        </p>
      </div>

      {/* GIG Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw size={28} className="animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => fetchPublishedGigs()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredGigs.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 text-center">
            <FileText size={36} className="text-gray-300" />
            <p className="font-semibold text-gray-800">
              No published GIGs found
            </p>
            <p className="text-sm text-gray-500">
              No live campaigns match your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">GIG</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Budget</th>
                  <th className="px-5 py-4">Deadline</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredGigs.map((gig) => (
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

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(gig.deadline)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge />
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => openDetails(gig.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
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

      {/* Detail loading */}
      {detailLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="rounded-xl bg-white p-6 text-center shadow-xl">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-blue-600"
            />
            <p className="mt-3 text-sm text-gray-600">
              Loading GIG details...
            </p>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {selectedGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-gray-200 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                  Published Campaign
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {selectedGig.title || "Untitled GIG"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  GIG ID: #{selectedGig.id}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <StatusBadge />

              <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                <InfoItem
                  icon={Building2}
                  label="Brand"
                  value={getBrandName(selectedGig)}
                />
                <InfoItem
                  icon={FileText}
                  label="Category"
                  value={getCategoryName(selectedGig)}
                />
                <InfoItem
                  icon={Users}
                  label="Required Students"
                  value={
                    selectedGig.required_students ??
                    selectedGig.student_limit ??
                    "Not specified"
                  }
                />
                <InfoItem
                  icon={Wallet}
                  label="Budget / Compensation"
                  value={getBudget(selectedGig)}
                />
                <InfoItem
                  icon={CalendarDays}
                  label="Deadline"
                  value={formatDate(selectedGig.deadline)}
                />
                <InfoItem
                  icon={CalendarDays}
                  label="Created At"
                  value={formatDate(selectedGig.created_at)}
                />
              </div>

              <section>
                <h3 className="mb-2 font-semibold text-gray-900">
                  Description
                </h3>
                <div className="whitespace-pre-wrap rounded-xl border border-gray-200 p-4 text-sm leading-7 text-gray-700">
                  {selectedGig.description || "No description provided."}
                </div>
              </section>

              {Array.isArray(selectedGig.deliverables_list) &&
                selectedGig.deliverables_list.length > 0 && (
                  <section>
                    <h3 className="mb-2 font-semibold text-gray-900">
                      Deliverables
                    </h3>

                    <div className="space-y-2">
                      {selectedGig.deliverables_list.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="rounded-lg border border-gray-200 p-3 text-sm"
                        >
                          <p className="font-medium text-gray-800">
                            {item.title || item.name || `Deliverable ${index + 1}`}
                          </p>
                          {item.description && (
                            <p className="mt-1 text-gray-500">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              {/* Pause action */}
              <section className="border-t border-gray-200 pt-5">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Campaign Management
                </h3>

                {selectedGig.status === "PUBLISHED" ? (
                  <>
                    {!showPauseForm ? (
                      <button
                        disabled={actionLoading}
                        onClick={() => setShowPauseForm(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                      >
                        <PauseCircle size={16} />
                        Pause GIG
                      </button>
                    ) : (
                      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Pause Reason
                        </label>

                        <textarea
                          rows={4}
                          value={pauseNote}
                          onChange={(e) => setPauseNote(e.target.value)}
                          placeholder="Explain why this GIG is being paused..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />

                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={pauseGig}
                            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                          >
                            Confirm Pause
                          </button>

                          <button
                            onClick={() => {
                              setShowPauseForm(false);
                              setPauseNote("");
                            }}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                    This GIG is no longer published.
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-white p-2 text-gray-500 shadow-sm">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}
