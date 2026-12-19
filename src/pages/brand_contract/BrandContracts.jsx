
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Search,
  RefreshCw,
  Eye,
  CalendarDays,
  Users,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  LoaderCircle,
  BriefcaseBusiness,
} from "lucide-react";

import api from "../../api/axios";

const STATUS_CONFIG = {
  DRAFT: {
    label: "Draft",
    className: "bg-gray-100 text-gray-700",
    icon: FileText,
  },
  ACTIVE: {
    label: "Active",
    className: "bg-blue-100 text-blue-700",
    icon: Clock,
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  DISPUTED: {
    label: "Disputed",
    className: "bg-orange-100 text-orange-700",
    icon: AlertTriangle,
  },
};

const formatCurrency = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-GB", {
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

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className: "bg-gray-100 text-gray-700",
    icon: FileText,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <config.icon size={13} />
      {config.label}
    </span>
  );
};

const BrandContracts = () => {
  const navigate = useNavigate();

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchContracts = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/contracts/");

      const result = response.data?.data;

      setContracts(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Contract fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load contracts. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const summary = useMemo(() => {
    return {
      total: contracts.length,
      active: contracts.filter((item) => item.status === "ACTIVE").length,
      completed: contracts.filter(
        (item) => item.status === "COMPLETED"
      ).length,
      pending: contracts.filter(
        (item) => item.status === "DRAFT"
      ).length,
      cancelled: contracts.filter(
        (item) => item.status === "CANCELLED"
      ).length,
      disputed: contracts.filter(
        (item) => item.status === "DISPUTED"
      ).length,
    };
  }, [contracts]);

  const filteredContracts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return contracts.filter((contract) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        contract.status === statusFilter;

      const matchesSearch =
        !query ||
        String(contract.contract_number || "")
          .toLowerCase()
          .includes(query) ||
        String(contract.gig_title || "")
          .toLowerCase()
          .includes(query) ||
        String(contract.student_name || "")
          .toLowerCase()
          .includes(query) ||
        String(contract.title || "")
          .toLowerCase()
          .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [contracts, search, statusFilter]);

  const handleViewDetails = (contractId) => {
    navigate(`/brand/contracts/${contractId}`);
  };

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="text-indigo-600" size={27} />
            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Contracts
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track all your student collaboration contracts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchContracts(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Contracts"
          value={summary.total}
          icon={FileText}
          color="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Active Contracts"
          value={summary.active}
          icon={Clock}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Completed Contracts"
          value={summary.completed}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Pending Contracts"
          value={summary.pending}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Additional Status Summary */}
      <div className="flex flex-wrap gap-3">
        <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          Cancelled: {summary.cancelled}
        </span>

        <span className="rounded-lg bg-orange-50 px-3 py-2 text-sm font-medium text-orange-700">
          Disputed: {summary.disputed}
        </span>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contract number, GIG or student..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="DISPUTED">Disputed</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Showing {filteredContracts.length} of {contracts.length} contracts
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => fetchContracts()}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
          <LoaderCircle
            size={35}
            className="animate-spin text-indigo-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading contracts...
          </p>
        </div>
      ) : (
        <>
          {/* Empty State */}
          {!error && filteredContracts.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <FileText size={27} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                {contracts.length === 0
                  ? "No Contracts Yet"
                  : "No Matching Contracts"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                {contracts.length === 0
                  ? "When you hire a student for one of your GIGs, the contract will appear here."
                  : "Try changing your search keyword or status filter."}
              </p>
            </div>
          )}

          {/* Contract List */}
          {filteredContracts.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-200 px-5 py-4">
                <h2 className="font-semibold text-gray-900">
                  Contract List
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Review your contracts and student collaboration details.
                </p>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredContracts.map((contract) => (
                  <div
                    key={contract.id}
                    className="p-5 transition hover:bg-gray-50"
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      {/* Main Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {contract.title || contract.gig_title}
                          </h3>

                          <StatusBadge status={contract.status} />
                        </div>

                        <p className="mt-1 text-xs font-medium text-indigo-600">
                          {contract.contract_number}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <div className="flex items-start gap-2">
                            <BriefcaseBusiness
                              size={17}
                              className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div className="min-w-0">
                              <p className="text-xs text-gray-500">
                                GIG
                              </p>
                              <p className="truncate text-sm font-medium text-gray-800">
                                {contract.gig_title || "Not available"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <Users
                              size={17}
                              className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div className="min-w-0">
                              <p className="text-xs text-gray-500">
                                Selected Student
                              </p>
                              <p className="truncate text-sm font-medium text-gray-800">
                                {contract.student_name || "Not available"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <CalendarDays
                              size={17}
                              className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div>
                              <p className="text-xs text-gray-500">
                                Submission Deadline
                              </p>
                              <p className="text-sm font-medium text-gray-800">
                                {formatDate(contract.submission_deadline)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Compensation and Action */}
                      <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 xl:min-w-56 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
                        <div>
                          <p className="text-xs text-gray-500">
                            Gross Compensation
                          </p>
                          <p className="mt-1 text-lg font-bold text-gray-900">
                            {formatCurrency(
                              contract.compensation_amount,
                              contract.currency
                            )}
                          </p>
                        </div>

                        {contract.net_amount !== null &&
                          contract.net_amount !== undefined && (
                            <div>
                              <p className="text-xs text-gray-500">
                                Student Net Earning
                              </p>
                              <p className="text-sm font-semibold text-green-700">
                                {formatCurrency(
                                  contract.net_amount,
                                  contract.currency
                                )}
                              </p>
                            </div>
                          )}

                        <button
                          type="button"
                          onClick={() => handleViewDetails(contract.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BrandContracts;
