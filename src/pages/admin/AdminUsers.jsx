
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  GraduationCap,
  Building2,
  ShieldCheck,
  Eye,
  Power,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";

const PAGE_SIZE = 10;

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const roleStyles = {
  STUDENT: "bg-blue-50 text-blue-700",
  BRAND: "bg-purple-50 text-purple-700",
  ADMIN: "bg-orange-50 text-orange-700",
};

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  // Fetch all users
  const fetchUsers = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/auth/admin/users/");

      if (!response.data?.success) {
        throw new Error("Unable to retrieve users.");
      }

      setUsers(response.data.data || []);
    } catch (err) {
      console.error("Admin users error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Search and filters
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        !keyword ||
        user.email?.toLowerCase().includes(keyword) ||
        user.phone?.toLowerCase().includes(keyword) ||
        String(user.id).includes(keyword);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.is_active) ||
        (statusFilter === "INACTIVE" && !user.is_active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / PAGE_SIZE)
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter]);

  // Summary counts
  const counts = useMemo(
    () => ({
      total: users.length,
      students: users.filter((u) => u.role === "STUDENT").length,
      brands: users.filter((u) => u.role === "BRAND").length,
      admins: users.filter((u) => u.role === "ADMIN").length,
      active: users.filter((u) => u.is_active).length,
    }),
    [users]
  );

  // User details
  const openDetails = async (userId) => {
    try {
      setDetailsLoading(true);
      setSelectedUser(null);

      const response = await api.get(
        `/auth/admin/users/${userId}/`
      );

      if (!response.data?.success) {
        throw new Error("Unable to retrieve user details.");
      }

      setSelectedUser(response.data.data);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load user details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Activate / Deactivate user
  const toggleUserStatus = async (user) => {
    if (user.role === "ADMIN") return;

    const nextStatus = !user.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } this account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user.id);

      const response = await api.patch(
        `/auth/admin/users/${user.id}/status/`,
        { is_active: nextStatus }
      );

      if (!response.data?.success) {
        throw new Error("Unable to update account status.");
      }

      const updatedUser = response.data.data;

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? updatedUser : item
        )
      );

      setSelectedUser((previous) =>
        previous?.id === user.id ? updatedUser : previous
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const closeModal = () => {
    if (detailsLoading) return;
    setSelectedUser(null);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-blue-600"
            size={32}
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading users...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            USER MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            All Users
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage student, brand and administrator accounts.
          </p>
        </div>

        <button
          onClick={() => fetchUsers(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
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
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "Total Users",
            value: counts.total,
            icon: Users,
            color: "blue",
          },
          {
            label: "Students",
            value: counts.students,
            icon: GraduationCap,
            color: "purple",
          },
          {
            label: "Brands",
            value: counts.brands,
            icon: Building2,
            color: "orange",
          },
          {
            label: "Administrators",
            value: counts.admins,
            icon: ShieldCheck,
            color: "teal",
          },
          {
            label: "Active Accounts",
            value: counts.active,
            icon: Power,
            color: "green",
          },
        ].map((item) => {
          const Icon = item.icon;

          const iconColors = {
            blue: "bg-blue-50 text-blue-600",
            purple: "bg-purple-50 text-purple-600",
            orange: "bg-orange-50 text-orange-600",
            teal: "bg-teal-50 text-teal-600",
            green: "bg-green-50 text-green-600",
          };

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>

                <div
                  className={`rounded-lg p-2 ${iconColors[item.color]}`}
                >
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email, phone or ID..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Students</option>
            <option value="BRAND">Brands</option>
            <option value="ADMIN">Administrators</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

        </div>
      </div>

      {/* User Directory */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              User Directory
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredUsers.length} matching account(s)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4 font-semibold">User</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">
                  Email Verification
                </th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Joined</th>

                <th className="w-[240px] px-5 py-4 text-center font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {paginatedUsers.map((user) => (
                <tr
                  key={user.id}
                  className="transition hover:bg-slate-50"
                >

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {user.email}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      ID #{user.id} · {user.phone}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        roleStyles[user.role] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-semibold ${
                        user.is_verified
                          ? "text-green-700"
                          : "text-amber-700"
                      }`}
                    >
                      {user.is_verified ? "Verified" : "Not Verified"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.is_active
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {formatDate(user.date_joined)}
                  </td>

                  {/* Visible Actions */}
                  <td className="px-5 py-4 text-center">
                    <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap">

                      <button
                        onClick={() => openDetails(user.id)}
                        title="View user details"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-blue-600 hover:border-blue-200 hover:bg-blue-50"
                      >
                        <Eye size={16} />
                        Details
                      </button>

                      {user.role !== "ADMIN" && (
                        <button
                          onClick={() => toggleUserStatus(user)}
                          disabled={actionLoading === user.id}
                          title={
                            user.is_active
                              ? "Deactivate account"
                              : "Activate account"
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.is_active
                              ? "border-red-100 bg-white text-red-600 hover:bg-red-50"
                              : "border-green-100 bg-white text-green-600 hover:bg-green-50"
                          }`}
                        >
                          {actionLoading === user.id ? (
                            <RefreshCw
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Power size={15} />
                          )}

                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>
                      )}

                    </div>
                  </td>

                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No users found matching your filters.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-500">
            Showing{" "}
            {filteredUsers.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(
              currentPage * PAGE_SIZE,
              filteredUsers.length
            )}
            {" of "}
            {filteredUsers.length} users
          </p>

          <div className="flex items-center gap-2">

            <button
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm font-medium text-slate-700">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>

          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {(detailsLoading || selectedUser) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="font-bold text-slate-900">
                User Details
              </h2>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="p-10 text-center">
                <RefreshCw
                  className="mx-auto animate-spin text-blue-600"
                  size={28}
                />

                <p className="mt-3 text-sm text-slate-500">
                  Loading details...
                </p>
              </div>
            ) : selectedUser && (
              <div className="space-y-5 p-6">

                <div>
                  <p className="text-xs text-slate-500">Account ID</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    #{selectedUser.id}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 text-slate-400"
                    size={18}
                  />

                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="mt-1 break-all text-sm font-medium text-slate-900">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 text-slate-400"
                    size={18}
                  />

                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {selectedUser.phone}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Role</p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      roleStyles[selectedUser.role] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {selectedUser.role}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-xs text-slate-500">
                      Account Status
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedUser.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Email Verification
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedUser.is_verified
                        ? "Verified"
                        : "Not Verified"}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays
                    className="mt-0.5 text-slate-400"
                    size={18}
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Joined Date
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {formatDate(selectedUser.date_joined)}
                    </p>
                  </div>
                </div>

                {selectedUser.role !== "ADMIN" && (
                  <button
                    onClick={() => toggleUserStatus(selectedUser)}
                    disabled={actionLoading === selectedUser.id}
                    className={`w-full rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 ${
                      selectedUser.is_active
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {actionLoading === selectedUser.id
                      ? "Updating..."
                      : selectedUser.is_active
                        ? "Deactivate Account"
                        : "Activate Account"}
                  </button>
                )}

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
