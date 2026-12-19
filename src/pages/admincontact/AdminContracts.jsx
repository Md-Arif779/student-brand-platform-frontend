
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  Eye,
  X,
  Calendar,
  User,
  Building2,
  Briefcase,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import api from "../../api/axios";

const PAGE_SIZE = 10;

const statusStyles = {
  DRAFT: "bg-gray-100 text-gray-700",
  ACTIVE: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  DISPUTED: "bg-orange-100 text-orange-700",
};

const formatCurrency = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency || "BDT",
    maximumFractionDigits: 2,
  }).format(value);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.detail ||
    "Something went wrong. Please try again."
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const normalizedStatus = status || "UNKNOWN";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[normalizedStatus] || "bg-gray-100 text-gray-700"
      }`}
    >
      {normalizedStatus.replaceAll("_", " ")}
    </span>
  );
};

const AdminContracts = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedContract, setSelectedContract] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchContracts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/contracts/", {
        params: {
          status: statusFilter,
          search: search.trim(),
        },
      });

      const result = response?.data?.data;

      setContracts(Array.isArray(result) ? result : []);
      setCurrentPage(1);
    } catch (err) {
      setError(getErrorMessage(err));
      setContracts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const summary = useMemo(() => {
    return {
      total: contracts.length,
      active: contracts.filter((item) => item.status === "ACTIVE").length,
      completed: contracts.filter((item) => item.status === "COMPLETED").length,
      cancelled: contracts.filter((item) => item.status === "CANCELLED").length,
      disputed: contracts.filter((item) => item.status === "DISPUTED").length,
      draft: contracts.filter((item) => item.status === "DRAFT").length,
    };
  }, [contracts]);

  const totalPages = Math.max(1, Math.ceil(contracts.length / PAGE_SIZE));

  const paginatedContracts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return contracts.slice(start, start + PAGE_SIZE);
  }, [contracts, currentPage]);

  const openDetails = async (contractId) => {
    try {
      setSelectedContract(null);
      setDetailError("");
      setDetailLoading(true);

      const response = await api.get(`/contracts/${contractId}/`);

      setSelectedContract(response?.data?.data || null);
    } catch (err) {
      setDetailError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedContract(null);
    setDetailError("");
  };

  const renderInfo = (label, value) => (
    <div className="rounded-lg bg-gray-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-gray-900">
        {value || "—"}
      </p>
    </div>
  );

  const renderDeliverables = (deliverables) => {
    if (!deliverables) return <p className="text-sm text-gray-500">No deliverables available.</p>;

    if (Array.isArray(deliverables)) {
      return (
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700">
          {deliverables.map((item, index) => (
            <li key={index}>
              {typeof item === "string"
                ? item
                : item?.title || item?.name || JSON.stringify(item)}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof deliverables === "object") {
      return (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
          {JSON.stringify(deliverables, null, 2)}
        </pre>
      );
    }

    return <p className="whitespace-pre-wrap text-sm text-gray-700">{deliverables}</p>;
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <FileText size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Contracts Management
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Monitor and review all platform contracts.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchContracts(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Contracts"
          value={summary.total}
          icon={FileText}
          color="bg-indigo-100 text-indigo-700"
        />

        <StatCard
          title="Active"
          value={summary.active}
          icon={Clock}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Completed"
          value={summary.completed}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Cancelled"
          value={summary.cancelled}
          icon={XCircle}
          color="bg-red-100 text-red-700"
        />

        <StatCard
          title="Disputed"
          value={summary.disputed}
          icon={AlertCircle}
          color="bg-orange-100 text-orange-700"
        />

        <StatCard
          title="Draft"
          value={summary.draft}
          icon={FileText}
          color="bg-gray-100 text-gray-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search contract number, GIG, brand or student..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="DISPUTED">Disputed</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => fetchContracts()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Contracts</h2>
          <p className="mt-1 text-sm text-gray-500">
            {contracts.length} contract(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
            <Loader2 size={22} className="animate-spin" />
            Loading contracts...
          </div>
        ) : contracts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <FileText size={42} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No contracts found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Contracts will appear here when they are created.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Contract</th>
                    <th className="px-5 py-4">GIG</th>
                    <th className="px-5 py-4">Brand</th>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Net Earning</th>
                    <th className="px-5 py-4">Deadline</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedContracts.map((contract) => (
                    <tr key={contract.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {contract.contract_number || `#${contract.id}`}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {formatDate(contract.created_at)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-52 truncate font-medium text-gray-800">
                          {contract.gig_title || "—"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          GIG #{contract.gig}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {contract.brand_name || "—"}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {contract.student_name || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-green-700">
                          {formatCurrency(
                            contract.net_amount,
                            contract.currency
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(contract.submission_deadline)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={contract.status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => openDetails(contract.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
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

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, contracts.length)} of{" "}
                {contracts.length}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-3 text-sm font-medium text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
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

      {/* Details Modal */}
      {(selectedContract || detailLoading || detailError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Contract Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Complete contract information
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                <Loader2 size={22} className="animate-spin" />
                Loading contract details...
              </div>
            ) : detailError ? (
              <div className="p-8 text-center text-sm text-red-600">
                {detailError}
              </div>
            ) : selectedContract ? (
              <div className="space-y-6 p-5">
                {/* Contract Header */}
                <div className="flex flex-col justify-between gap-3 rounded-xl bg-indigo-50 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      Contract Number
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-gray-900">
                      {selectedContract.contract_number || `#${selectedContract.id}`}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {selectedContract.title || selectedContract.gig_title || "Contract"}
                    </p>
                  </div>

                  <StatusBadge status={selectedContract.status} />
                </div>

                {/* Parties */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <User size={18} />
                    Contract Parties
                  </h3>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {renderInfo("Brand", selectedContract.brand_name)}
                    {renderInfo("Student", selectedContract.student_name)}
                    {renderInfo("GIG", selectedContract.gig_title)}
                    {renderInfo("GIG ID", selectedContract.gig)}
                    {renderInfo("Application ID", selectedContract.application)}
                  </div>
                </div>

                {/* Financial Details */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <DollarSign size={18} />
                    Financial Breakdown
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 p-4">
                      <p className="text-xs text-gray-500">Gross Compensation</p>
                      <p className="mt-2 text-lg font-bold text-gray-900">
                        {formatCurrency(
                          selectedContract.compensation_amount,
                          selectedContract.currency
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                      <p className="text-xs text-orange-700">
                        Commission ({selectedContract.commission_rate}%)
                      </p>
                      <p className="mt-2 text-lg font-bold text-orange-700">
                        {formatCurrency(
                          selectedContract.commission_amount,
                          selectedContract.currency
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                      <p className="text-xs text-green-700">
                        Student Net Earning
                      </p>
                      <p className="mt-2 text-lg font-bold text-green-700">
                        {formatCurrency(
                          selectedContract.net_amount,
                          selectedContract.currency
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <Calendar size={18} />
                    Contract Timeline
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {renderInfo(
                      "Work Start Date",
                      formatDate(selectedContract.work_start_date)
                    )}
                    {renderInfo(
                      "Submission Deadline",
                      formatDate(selectedContract.submission_deadline)
                    )}
                    {renderInfo(
                      "Activated At",
                      formatDateTime(selectedContract.activated_at)
                    )}
                    {renderInfo(
                      "Completed At",
                      formatDateTime(selectedContract.completed_at)
                    )}
                    {renderInfo(
                      "Created At",
                      formatDateTime(selectedContract.created_at)
                    )}
                    {renderInfo(
                      "Last Updated",
                      formatDateTime(selectedContract.updated_at)
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                    <Briefcase size={18} />
                    Contract Description
                  </h3>

                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {selectedContract.description || "No description available."}
                    </p>
                  </div>
                </div>

                {/* Deliverables */}
                <div>
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Deliverables Snapshot
                  </h3>

                  <div className="rounded-xl border border-gray-200 p-4">
                    {renderDeliverables(selectedContract.deliverables_snapshot)}
                  </div>
                </div>

                {/* Terms */}
                <div>
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Terms & Conditions
                  </h3>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {selectedContract.terms_and_conditions ||
                        "No additional terms available."}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContracts;
