
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Users,
  UserCheck,
  UserX,
  MailCheck,
  MailWarning,
  Search,
  RefreshCw,
  Eye,
  Power,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  CalendarDays,
  Phone,
  Mail,
  ShieldCheck,
} from "lucide-react";
import api from "../../api/axios";

const PAGE_SIZE = 10;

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

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">
          {value}
        </h3>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      active
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {active ? "Active" : "Inactive"}
  </span>
);

const VerificationBadge = ({ verified }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      verified
        ? "bg-blue-100 text-blue-700"
        : "bg-amber-100 text-amber-700"
    }`}
  >
    {verified ? "Verified" : "Not Verified"}
  </span>
);

export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedBrand, setSelectedBrand] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchBrands = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get(
        "/auth/admin/users/?role=BRAND"
      );

      setBrands(response.data?.data || []);
    } catch (err) {
      console.error("Brand list error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load brand accounts. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const stats = useMemo(() => ({
    total: brands.length,
    active: brands.filter((brand) => brand.is_active).length,
    inactive: brands.filter((brand) => !brand.is_active).length,
    verified: brands.filter((brand) => brand.is_verified).length,
    notVerified: brands.filter((brand) => !brand.is_verified).length,
  }), [brands]);

  const filteredBrands = useMemo(() => {
    let result = [...brands];

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter((brand) =>
        String(brand.id).includes(query) ||
        brand.email?.toLowerCase().includes(query) ||
        brand.phone?.toLowerCase().includes(query)
      );
    }

    if (statusFilter === "ACTIVE") {
      result = result.filter((brand) => brand.is_active);
    } else if (statusFilter === "INACTIVE") {
      result = result.filter((brand) => !brand.is_active);
    }

    if (verificationFilter === "VERIFIED") {
      result = result.filter((brand) => brand.is_verified);
    } else if (verificationFilter === "NOT_VERIFIED") {
      result = result.filter((brand) => !brand.is_verified);
    }

    return result;
  }, [brands, search, statusFilter, verificationFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, verificationFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBrands.length / PAGE_SIZE)
  );

  const paginatedBrands = filteredBrands.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openDetails = async (brandId) => {
    try {
      setDetailsLoading(true);
      setSelectedBrand(null);

      const response = await api.get(
        `/auth/admin/users/${brandId}/`
      );

      setSelectedBrand(response.data?.data || null);
    } catch (err) {
      console.error("Brand details error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to load brand details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const toggleBrandStatus = async (brand) => {
    if (!brand || brand.role !== "BRAND") return;

    const nextStatus = !brand.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } this brand account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingStatus(true);

      const response = await api.patch(
        `/auth/admin/users/${brand.id}/status/`,
        {
          is_active: nextStatus,
        }
      );

      const updatedBrand = response.data?.data;

      if (updatedBrand) {
        setBrands((previous) =>
          previous.map((item) =>
            item.id === brand.id
              ? { ...item, ...updatedBrand }
              : item
          )
        );

        setSelectedBrand((previous) =>
          previous?.id === brand.id
            ? { ...previous, ...updatedBrand }
            : previous
        );
      }
    } catch (err) {
      console.error("Brand status update error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to update brand account status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <Building2 size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Brands Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and monitor registered brand accounts.
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchBrands(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Brands"
          value={stats.total}
          icon={Building2}
          color="bg-purple-100 text-purple-700"
        />

        <StatCard
          title="Active Brands"
          value={stats.active}
          icon={UserCheck}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Inactive Brands"
          value={stats.inactive}
          icon={UserX}
          color="bg-red-100 text-red-700"
        />

        <StatCard
          title="Email Verified"
          value={stats.verified}
          icon={MailCheck}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Not Verified"
          value={stats.notVerified}
          icon={MailWarning}
          color="bg-amber-100 text-amber-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email, phone or brand ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500"
          >
            <option value="ALL">All Account Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500"
          >
            <option value="ALL">All Email Verification</option>
            <option value="VERIFIED">Email Verified</option>
            <option value="NOT_VERIFIED">Not Verified</option>
          </select>
        </div>
      </div>

      {/* Brand Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Brand Accounts
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredBrands.length} brand account(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
            <Loader2 size={22} className="animate-spin" />
            Loading brand accounts...
          </div>
        ) : paginatedBrands.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Building2 size={40} className="mb-3 text-gray-300" />
            <h3 className="font-semibold text-gray-700">
              No brands found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Brand ID</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Email Verification</th>
                    <th className="px-5 py-4">Account Status</th>
                    <th className="px-5 py-4">Joined Date</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedBrands.map((brand) => (
                    <tr
                      key={brand.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 font-semibold text-gray-700">
                        #{brand.id}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-900">
                        {brand.email || "N/A"}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {brand.phone || "N/A"}
                      </td>

                      <td className="px-5 py-4">
                        <VerificationBadge verified={brand.is_verified} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge active={brand.is_active} />
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(brand.date_joined)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openDetails(brand.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50"
                          >
                            <Eye size={15} />
                            Details
                          </button>

                          <button
                            onClick={() => toggleBrandStatus(brand)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                              brand.is_active
                                ? "border-red-200 text-red-600 hover:bg-red-50"
                                : "border-green-200 text-green-700 hover:bg-green-50"
                            }`}
                          >
                            <Power size={14} />
                            {brand.is_active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Showing{" "}
                {(currentPage - 1) * PAGE_SIZE + 1}
                {" "}to{" "}
                {Math.min(currentPage * PAGE_SIZE, filteredBrands.length)}
                {" "}of {filteredBrands.length} brands
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-3 text-sm font-medium text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={currentPage >= totalPages}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Brand Details Modal */}
      {(selectedBrand || detailsLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!detailsLoading && !updatingStatus) {
              setSelectedBrand(null);
            }
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {detailsLoading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                <Loader2 size={22} className="animate-spin" />
                Loading brand details...
              </div>
            ) : selectedBrand ? (
              <>
                <div className="flex items-center justify-between border-b border-gray-200 p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                      <Building2 size={23} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Brand Details
                      </h2>
                      <p className="text-sm text-gray-500">
                        Account #{selectedBrand.id}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedBrand(null)}
                    disabled={updatingStatus}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Account ID</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        #{selectedBrand.id}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Role</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {selectedBrand.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                    <Mail size={19} className="mt-0.5 text-gray-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Email Address</p>
                      <p className="mt-1 break-all font-medium text-gray-900">
                        {selectedBrand.email || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                    <Phone size={19} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Phone Number</p>
                      <p className="mt-1 font-medium text-gray-900">
                        {selectedBrand.phone || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                      <ShieldCheck size={19} className="text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          Email Verification
                        </p>
                        <p className="text-xs text-gray-500">
                          Account email verification status
                        </p>
                      </div>
                    </div>

                    <VerificationBadge
                      verified={selectedBrand.is_verified}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        Account Status
                      </p>
                      <p className="text-xs text-gray-500">
                        Brand account availability
                      </p>
                    </div>

                    <StatusBadge active={selectedBrand.is_active} />
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                    <CalendarDays size={19} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Date Joined</p>
                      <p className="mt-1 font-medium text-gray-900">
                        {formatDate(selectedBrand.date_joined)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 p-5 sm:flex-row">
                  <button
                    onClick={() => setSelectedBrand(null)}
                    disabled={updatingStatus}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Close
                  </button>

                  <button
                    onClick={() => toggleBrandStatus(selectedBrand)}
                    disabled={updatingStatus}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                      selectedBrand.is_active
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {updatingStatus ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Power size={16} />
                    )}

                    {selectedBrand.is_active
                      ? "Deactivate Brand"
                      : "Activate Brand"}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
