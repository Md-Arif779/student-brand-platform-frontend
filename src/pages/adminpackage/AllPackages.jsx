
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  RefreshCw,
  Search,
  Eye,
  Edit,
  Power,
  X,
  CheckCircle,
  XCircle,
  Layers,
  Users,
  HardDrive,
  Megaphone,
} from "lucide-react";
import api from "../../api/axios";

const initialForm = {
  name: "",
  description: "",
  price: "",
  billing_cycle: "MONTHLY",
  gig_limit: 0,
  applicant_limit: "",
  student_selection_limit: "",
  campaign_limit: "",
  storage_limit_mb: 0,
  feature_flags: {},
  is_active: true,
};

const formatPrice = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

const formatLimit = (value) =>
  value === null || value === "" ? "Unlimited" : value;

export default function AllPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [modalType, setModalType] = useState("");
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const pageSize = 10;

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/packages/", {
        params: {
          status: statusFilter,
          search: search.trim(),
        },
      });

      const result = response.data?.data || [];
      setPackages(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load packages."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const counts = useMemo(() => ({
    total: packages.length,
    active: packages.filter((p) => p.is_active).length,
    inactive: packages.filter((p) => !p.is_active).length,
  }), [packages]);

  const totalPages = Math.max(
    1,
    Math.ceil(packages.length / pageSize)
  );

  const currentPackages = packages.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const openDetails = async (item) => {
    try {
      const response = await api.get(`/packages/${item.id}/`);
      setSelectedPackage(response.data.data);
      setModalType("details");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load package details."
      );
    }
  };

  const openEdit = (item) => {
    setSelectedPackage(item);
    setForm({
      name: item.name || "",
      description: item.description || "",
      price: item.price ?? "",
      billing_cycle: item.billing_cycle || "MONTHLY",
      gig_limit: item.gig_limit ?? 0,
      applicant_limit: item.applicant_limit ?? "",
      student_selection_limit: item.student_selection_limit ?? "",
      campaign_limit: item.campaign_limit ?? "",
      storage_limit_mb: item.storage_limit_mb ?? 0,
      feature_flags: item.feature_flags || {},
      is_active: item.is_active,
    });
    setModalType("edit");
  };

  const savePackage = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...form,
        price: Number(form.price),
        gig_limit: Number(form.gig_limit),
        applicant_limit:
          form.applicant_limit === ""
            ? null
            : Number(form.applicant_limit),
        student_selection_limit:
          form.student_selection_limit === ""
            ? null
            : Number(form.student_selection_limit),
        campaign_limit:
          form.campaign_limit === ""
            ? null
            : Number(form.campaign_limit),
        storage_limit_mb: Number(form.storage_limit_mb),
      };

      await api.patch(
        `/packages/${selectedPackage.id}/`,
        payload
      );

      alert("Package updated successfully.");
      setModalType("");
      fetchPackages();
    } catch (err) {
      const data = err.response?.data;
      alert(
        data?.message ||
          JSON.stringify(data) ||
          "Failed to update package."
      );
    } finally {
      setSaving(false);
    }
  };

  const deactivatePackage = async (item) => {
    if (!window.confirm(
      `Are you sure you want to deactivate "${item.name}"?`
    )) return;

    try {
      await api.delete(`/packages/${item.id}/`);
      alert("Package deactivated successfully.");
      fetchPackages();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to deactivate package."
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const closeModal = () => {
    setModalType("");
    setSelectedPackage(null);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            All Packages
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage platform subscription packages.
          </p>
        </div>

        <button
          onClick={fetchPackages}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Packages",
            value: counts.total,
            icon: Package,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            label: "Active Packages",
            value: counts.active,
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            label: "Inactive Packages",
            value: counts.inactive,
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-50",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {item.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {item.value}
                  </p>
                </div>
                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon className={item.color} size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search package name or description..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClass} md:w-48`}
          >
            <option value="ALL">All Packages</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={fetchPackages}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="font-semibold text-gray-900">
            Package List
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {packages.length} package(s) found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading packages...
          </div>
        ) : packages.length === 0 ? (
          <div className="p-12 text-center">
            <Package
              size={40}
              className="mx-auto mb-3 text-gray-300"
            />
            <p className="font-medium text-gray-700">
              No packages found
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Package</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Billing</th>
                    <th className="px-5 py-4">GIG Limit</th>
                    <th className="px-5 py-4">Applicants</th>
                    <th className="px-5 py-4">Student Selection</th>
                    <th className="px-5 py-4">Storage</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {currentPackages.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {item.name}
                        </p>
                        <p className="mt-1 max-w-[180px] truncate text-xs text-gray-500">
                          {item.description || "No description"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatPrice(item.price)}
                      </td>

                      <td className="px-5 py-4">
                        {item.billing_cycle}
                      </td>

                      <td className="px-5 py-4">
                        {formatLimit(item.gig_limit)}
                      </td>

                      <td className="px-5 py-4">
                        {formatLimit(item.applicant_limit)}
                      </td>

                      <td className="px-5 py-4">
                        {formatLimit(item.student_selection_limit)}
                      </td>

                      <td className="px-5 py-4">
                        {item.storage_limit_mb} MB
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {item.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => openDetails(item)}
                            title="Details"
                            className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => openEdit(item)}
                            title="Edit"
                            className="rounded-lg border p-2 text-indigo-600 hover:bg-indigo-50"
                          >
                            <Edit size={16} />
                          </button>

                          {item.is_active && (
                            <button
                              onClick={() => deactivatePackage(item)}
                              title="Deactivate"
                              className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                            >
                              <Power size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t p-4 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalType && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold">
                  {modalType === "edit"
                    ? "Edit Package"
                    : "Package Details"}
                </h2>
                <p className="text-sm text-gray-500">
                  {selectedPackage.name}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {modalType === "details" ? (
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                {[
                  ["Package Name", selectedPackage.name],
                  ["Price", formatPrice(selectedPackage.price)],
                  ["Billing Cycle", selectedPackage.billing_cycle],
                  ["GIG Limit", formatLimit(selectedPackage.gig_limit)],
                  ["Applicant Limit", formatLimit(selectedPackage.applicant_limit)],
                  ["Student Selection", formatLimit(selectedPackage.student_selection_limit)],
                  ["Campaign Limit", formatLimit(selectedPackage.campaign_limit)],
                  ["Storage", `${selectedPackage.storage_limit_mb} MB`],
                  ["Status", selectedPackage.is_active ? "Active" : "Inactive"],
                  ["Created", selectedPackage.created_at ? new Date(selectedPackage.created_at).toLocaleDateString() : "—"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {value}
                    </p>
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500">Description</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">
                    {selectedPackage.description || "No description"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500">Feature Flags</p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs">
                    {JSON.stringify(selectedPackage.feature_flags || {}, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <form onSubmit={savePackage} className="space-y-4 p-5">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Package Name
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Price (BDT)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      className={inputClass}
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Billing Cycle
                    </label>
                    <select
                      className={inputClass}
                      value={form.billing_cycle}
                      onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}
                    >
                      <option value="MONTHLY">Monthly</option>
                      <option value="QUARTERLY">Quarterly</option>
                      <option value="YEARLY">Yearly</option>
                    </select>
                  </div>

                  {[
                    ["gig_limit", "GIG Limit"],
                    ["applicant_limit", "Applicant Limit"],
                    ["student_selection_limit", "Student Selection Limit"],
                    ["campaign_limit", "Campaign Limit"],
                    ["storage_limit_mb", "Storage (MB)"],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className="mb-1 block text-sm font-medium">
                        {label}
                      </label>
                      <input
                        type="number"
                        min="0"
                        className={inputClass}
                        value={form[field]}
                        placeholder="Blank = Unlimited (where supported)"
                        onChange={(e) => setForm({
                          ...form,
                          [field]: e.target.value,
                        })}
                      />
                    </div>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({
                      ...form,
                      is_active: e.target.checked,
                    })}
                  />
                  Package Active
                </label>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
