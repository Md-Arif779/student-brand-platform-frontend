
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  FileText,
  BriefcaseBusiness,
  CalendarDays,
  Building2,
  CircleDollarSign,
  Clock3,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  Filter,
  LoaderCircle,
  Wallet,
} from "lucide-react";
import api from "../../api/axios";

const STATUS_OPTIONS = [
  "ALL",
  "PENDING",
  "ACTIVE",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "TERMINATED",
];

const statusStyles = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-green-50 text-green-700 border-green-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  TERMINATED: "bg-red-50 text-red-700 border-red-200",
};

const formatCurrency = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not specified";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  return (
    statusStyles[status] ||
    "bg-gray-100 text-gray-700 border-gray-200"
  );
};

const getContractsFromResponse = (response) => {
  const payload = response.data;

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;

  return [];
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function StudentMyContracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchContracts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/contracts/");

      setContracts(getContractsFromResponse(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your contracts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const filteredContracts = useMemo(() => {
    return contracts.filter((contract) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        contract.status?.toUpperCase() === statusFilter;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        contract.contract_number?.toLowerCase().includes(searchText) ||
        contract.title?.toLowerCase().includes(searchText) ||
        contract.gig_title?.toLowerCase().includes(searchText) ||
        contract.brand_name?.toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [contracts, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: contracts.length,
      active: contracts.filter((item) =>
        ["ACTIVE", "IN_PROGRESS"].includes(item.status?.toUpperCase())
      ).length,
      completed: contracts.filter(
        (item) => item.status?.toUpperCase() === "COMPLETED"
      ).length,
      earnings: contracts
        .filter((item) => item.status?.toUpperCase() === "COMPLETED")
        .reduce((total, item) => total + Number(item.net_amount || 0), 0),
    };
  }, [contracts]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#577A20]">
              STUDENT WORKSPACE
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              My Contracts
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your hired GIGs, contract terms and work deadlines.
            </p>
          </div>

          <button
            onClick={fetchContracts}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Contracts"
            value={stats.total}
            icon={FileText}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Active Contracts"
            value={stats.active}
            icon={BriefcaseBusiness}
            color="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Completed Contracts"
            value={stats.completed}
            icon={CheckCircle2}
            color="bg-green-50 text-green-600"
          />

          <StatCard
            title="Completed Earnings"
            value={formatCurrency(stats.earnings)}
            icon={Wallet}
            color="bg-purple-50 text-purple-600"
          />
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_220px]">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contract, GIG or brand..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A5D84B] focus:ring-2 focus:ring-[#A5D84B]/20"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A5D84B]"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status === "ALL"
                      ? "All Statuses"
                      : status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>

            <button
              onClick={fetchContracts}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white">
            <LoaderCircle
              size={36}
              className="animate-spin text-[#84B82E]"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading your contracts...
            </p>
          </div>
        ) : filteredContracts.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
              {contracts.length === 0 ? (
                <BriefcaseBusiness size={30} />
              ) : (
                <Search size={30} />
              )}
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              {contracts.length === 0
                ? "No contracts yet"
                : "No matching contracts"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {contracts.length === 0
                ? "When a brand hires you for a GIG, your contract will appear here."
                : "Try changing your search or status filter."}
            </p>

            {contracts.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                }}
                className="mt-5 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                Your Contracts
              </h2>

              <span className="text-sm text-gray-500">
                {filteredContracts.length} found
              </span>
            </div>

            {filteredContracts.map((contract) => (
              <div
                key={contract.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        {contract.contract_number}
                      </span>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          contract.status?.toUpperCase()
                        )}`}
                      >
                        {contract.status?.replaceAll("_", " ") || "UNKNOWN"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-gray-900">
                      {contract.title || contract.gig_title || "Untitled Contract"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {contract.gig_title || "GIG information unavailable"}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Building2 size={17} className="shrink-0 text-gray-400" />
                        <span>{contract.brand_name || "Brand"}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarDays size={17} className="shrink-0 text-gray-400" />
                        <span>
                          Deadline: {formatDate(contract.submission_deadline)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock3 size={17} className="shrink-0 text-gray-400" />
                        <span>
                          Created: {formatDate(contract.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex min-w-[190px] flex-col gap-3 rounded-xl bg-gray-50 p-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Your Net Amount
                      </p>

                      <p className="mt-1 text-xl font-bold text-gray-900">
                        {formatCurrency(
                          contract.net_amount,
                          contract.currency
                        )}
                      </p>
                    </div>

                    <div className="border-t border-gray-200 pt-3">
                      <p className="text-xs text-gray-500">
                        Contract Amount
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {formatCurrency(
                          contract.compensation_amount,
                          contract.currency
                        )}
                      </p>
                    </div>

                    <Link
                      to={`/student/contracts/${contract.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#101C2C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#26394F]"
                    >
                      <Eye size={16} />
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default StudentMyContracts;
