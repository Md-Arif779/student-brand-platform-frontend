
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  BriefcaseBusiness,
  UserRound,
  CalendarDays,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  LoaderCircle,
  RefreshCw,
  Percent,
  ClipboardList,
  Building2,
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
  if (amount === null || amount === undefined) return "Not available";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4">
    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
      <Icon size={19} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-900">
        {value || "Not available"}
      </p>
    </div>
  </div>
);

const Section = ({ title, icon: Icon, children }) => (
  <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
    <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4">
      <Icon size={19} className="text-indigo-600" />
      <h2 className="font-semibold text-gray-900">{title}</h2>
    </div>

    <div className="p-5">{children}</div>
  </section>
);

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className: "bg-gray-100 text-gray-700",
    icon: FileText,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.className}`}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
};

const ContractDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchContract = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get(`/contracts/${id}/`);

      setContract(response.data?.data || null);
    } catch (err) {
      console.error("Contract details error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load contract details. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContract();
  }, [fetchContract]);

  const deliverables = Array.isArray(contract?.deliverables_snapshot)
    ? contract.deliverables_snapshot
    : [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <LoaderCircle size={38} className="animate-spin text-indigo-600" />
        <p className="mt-3 text-sm text-gray-500">
          Loading contract details...
        </p>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="space-y-4 p-4 md:p-8">
        <button
          onClick={() => navigate("/brand/contracts")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Contracts
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle size={20} />
            <h2 className="font-semibold">Unable to load contract</h2>
          </div>

          <p className="mt-2 text-sm text-red-600">
            {error || "Contract not found."}
          </p>

          <button
            onClick={() => fetchContract()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const currency = contract.currency || "BDT";

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={() => navigate("/brand/contracts")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back to Contracts
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <FileText size={27} className="text-indigo-600" />

            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Contract Details
            </h1>

            <StatusBadge status={contract.status} />
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Contract Number:{" "}
            <span className="font-semibold text-indigo-600">
              {contract.contract_number}
            </span>
          </p>
        </div>

        <button
          onClick={() => fetchContract(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Contract Overview */}
      <Section title="Contract Overview" icon={FileText}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InfoCard
            icon={FileText}
            label="Contract Title"
            value={contract.title}
          />

          <InfoCard
            icon={BriefcaseBusiness}
            label="GIG Title"
            value={contract.gig_title}
          />

          <InfoCard
            icon={Building2}
            label="Brand"
            value={contract.brand_name}
          />

          <InfoCard
            icon={UserRound}
            label="Selected Student"
            value={contract.student_name}
          />

          <InfoCard
            icon={CalendarDays}
            label="Work Start Date"
            value={formatDate(contract.work_start_date)}
          />

          <InfoCard
            icon={CalendarDays}
            label="Submission Deadline"
            value={formatDate(contract.submission_deadline)}
          />

          <InfoCard
            icon={CalendarDays}
            label="Contract Created"
            value={formatDate(contract.created_at)}
          />

          <InfoCard
            icon={CheckCircle2}
            label="Completed Date"
            value={formatDate(contract.completed_at)}
          />
        </div>

        {contract.description && (
          <div className="mt-5 border-t border-gray-100 pt-5">
            <h3 className="text-sm font-semibold text-gray-800">
              Description
            </h3>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {contract.description}
            </p>
          </div>
        )}
      </Section>

      {/* Compensation */}
      <Section title="Compensation Breakdown" icon={Wallet}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-indigo-50 p-5">
            <p className="text-sm font-medium text-indigo-700">
              Gross Compensation
            </p>
            <p className="mt-2 text-2xl font-bold text-indigo-900">
              {formatCurrency(contract.compensation_amount, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-orange-50 p-5">
            <p className="text-sm font-medium text-orange-700">
              Platform Commission
            </p>
            <p className="mt-2 text-2xl font-bold text-orange-900">
              {formatCurrency(contract.commission_amount, currency)}
            </p>

            {contract.commission_rate !== null &&
              contract.commission_rate !== undefined && (
                <p className="mt-1 text-xs text-orange-700">
                  <Percent size={12} className="mr-1 inline" />
                  {contract.commission_rate}% commission
                </p>
              )}
          </div>

          <div className="rounded-xl bg-green-50 p-5">
            <p className="text-sm font-medium text-green-700">
              Student Net Earning
            </p>
            <p className="mt-2 text-2xl font-bold text-green-900">
              {formatCurrency(contract.net_amount, currency)}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-6 text-gray-500">
          The compensation breakdown is recorded in this contract. The
          commission and net earning values represent the agreed amounts
          for this collaboration.
        </p>
      </Section>

      {/* Deliverables */}
      <Section title="Deliverables" icon={ClipboardList}>
        {deliverables.length > 0 ? (
          <div className="space-y-3">
            {deliverables.map((item, index) => {
              const label =
                typeof item === "string"
                  ? item
                  : item?.title || item?.name || item?.description || JSON.stringify(item);

              return (
                <div
                  key={item?.id || index}
                  className="flex items-start gap-3 rounded-lg border border-gray-100 p-3"
                >
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-green-600"
                  />

                  <p className="text-sm text-gray-700">{label}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No deliverables information available.
          </p>
        )}
      </Section>

      {/* Terms */}
      <Section title="Terms & Conditions" icon={FileText}>
        {contract.terms_and_conditions ? (
          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {contract.terms_and_conditions}
          </p>
        ) : (
          <p className="text-sm text-gray-500">
            No additional terms and conditions available.
          </p>
        )}
      </Section>

      {/* Footer */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-800">
            Contract Reference
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {contract.contract_number}
          </p>
        </div>

        <button
          onClick={() => navigate("/brand/contracts")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <ArrowLeft size={16} />
          Back to Contracts
        </button>
      </div>
    </div>
  );
};

export default ContractDetails;
