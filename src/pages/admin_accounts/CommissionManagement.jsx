
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";

const CommissionManagement = () => {
  const [gigs, setGigs] = useState([]);
  const [commissions, setCommissions] = useState([]);

  const [selectedGig, setSelectedGig] = useState("");
  const [rate, setRate] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [gigResponse, commissionResponse] =
        await Promise.all([
          api.get("/admin/gigs/"),
          api.get("/admin/commissions/settings/"),
        ]);

      setGigs(gigResponse.data?.data || []);
      setCommissions(commissionResponse.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load GIG and commission information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeCommissions = useMemo(
    () => commissions.filter((item) => item.is_active),
    [commissions]
  );

  const activeCommissionMap = useMemo(() => {
    const map = {};

    activeCommissions.forEach((item) => {
      map[item.gig_id] = item;
    });

    return map;
  }, [activeCommissions]);

  const selectedGigData = gigs.find(
    (gig) => String(gig.id) === String(selectedGig)
  );

  const selectedCurrentCommission = selectedGig
    ? activeCommissionMap[selectedGig]
    : null;

  const stats = {
    totalGigs: gigs.length,
    configured: activeCommissions.length,
    pending: gigs.filter(
      (gig) => !activeCommissionMap[gig.id]
    ).length,
  };

  const handleGigChange = (value) => {
    setSelectedGig(value);
    setSuccess("");
    setError("");

    const existing = activeCommissionMap[value];

    setRate(
      existing ? String(existing.rate) : ""
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedGig) {
      setError("Please select a GIG.");
      return;
    }

    const commissionRate = Number(rate);

    if (
      rate === "" ||
      !Number.isFinite(commissionRate) ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      setError("Commission rate must be between 0 and 100.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/admin/commissions/settings/", {
        gig: Number(selectedGig),
        rate: commissionRate,
      });

      setSuccess("Commission configured successfully.");

      await loadData();

      setSelectedGig("");
      setRate("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.gig?.[0] ||
        err.response?.data?.rate?.[0] ||
        "Failed to configure commission."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading commission management...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Commission Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure commission rates for brand GIGs before approval.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total GIGs</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {stats.totalGigs}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">
            Commission Configured
          </p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {stats.configured}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">
            Commission Pending
          </p>
          <h2 className="mt-2 text-2xl font-bold text-orange-600">
            {stats.pending}
          </h2>
        </div>
      </div>

      {/* Configure Commission */}
      <div className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Configure GIG Commission
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Select a GIG from the list. You do not need to search
          for or manually enter its ID.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select GIG
            </label>

            <select
              value={selectedGig}
              onChange={(e) => handleGigChange(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Choose a GIG</option>

              {gigs.map((gig) => (
                <option key={gig.id} value={gig.id}>
                  {gig.title} — {gig.brand_name} (GIG #{gig.id})
                </option>
              ))}
            </select>
          </div>

          {selectedGigData && (
            <div className="rounded-lg bg-gray-50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500">GIG ID</p>
                  <p className="mt-1 font-semibold">
                    #{selectedGigData.id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Brand</p>
                  <p className="mt-1 font-semibold">
                    {selectedGigData.brand_name || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">GIG Status</p>
                  <p className="mt-1 font-semibold">
                    {selectedGigData.status || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t pt-3">
                <p className="text-xs text-gray-500">
                  Current Active Commission
                </p>

                <p className="mt-1 text-lg font-bold text-blue-700">
                  {selectedCurrentCommission
                    ? `${selectedCurrentCommission.rate}%`
                    : "Not configured"}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Commission Rate (%)
            </label>

            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="Enter commission percentage"
              className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />

            <p className="mt-1 text-xs text-gray-500">
              Enter a value between 0 and 100.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving || !selectedGig}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : selectedCurrentCommission
                ? "Update Commission"
                : "Configure Commission"}
          </button>
        </form>
      </div>

      {/* Commission List */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="border-b p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Commission Records
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Active and previous commission configurations.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-3 font-medium">GIG</th>
                <th className="px-5 py-3 font-medium">Brand</th>
                <th className="px-5 py-3 font-medium">Commission</th>
                <th className="px-5 py-3 font-medium">Created By</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {commissions.map((item) => {
                const gig = gigs.find(
                  (g) => g.id === item.gig_id
                );

                return (
                  <tr key={item.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {gig?.title || `GIG #${item.gig_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        GIG #{item.gig_id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {gig?.brand_name || "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {item.rate}%
                    </td>

                    <td className="px-5 py-4">
                      {item.created_by ?? "—"}
                    </td>

                    <td className="px-5 py-4">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {commissions.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No commission records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CommissionManagement;
