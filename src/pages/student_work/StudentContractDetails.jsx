
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle,
  Clock,
  FileText,
  LoaderCircle,
  AlertCircle,
  Wallet,
} from "lucide-react";
import api from "../../api/axios";

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-700",
  ACTIVE: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  TERMINATED: "bg-red-100 text-red-700",
};

function formatDate(value) {
  if (!value) return "Not specified";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatMoney(amount, currency = "BDT") {
  if (amount === null || amount === undefined) return "—";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

function DetailItem({ label, value }) {
  return (
    <div className="border-b border-gray-100 py-4 last:border-0">
      <p className="mb-1 text-sm text-gray-500">{label}</p>
      <p className="break-words font-semibold text-gray-800">
        {value || "Not specified"}
      </p>
    </div>
  );
}

function StudentContractDetails() {
  const { id } = useParams();

  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchContract = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/contracts/${id}/`);

        setContract(response.data?.data || null);

        if (!response.data?.data) {
          setError("Contract information could not be found.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.response?.data?.detail ||
          "Failed to load contract details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchContract();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-lime-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading contract details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Link
          to="/student/contracts"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to My Contracts
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h2 className="mt-3 text-lg font-bold text-gray-900">
            Unable to Load Contract
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const status = contract.status || "UNKNOWN";
  const statusClass =
    statusStyles[status] || "bg-gray-100 text-gray-700";

  const deliverables = Array.isArray(contract.deliverables_snapshot)
    ? contract.deliverables_snapshot
    : [];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Back */}
        <Link
          to="/student/contracts"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-gray-950"
        >
          <ArrowLeft size={17} />
          Back to My Contracts
        </Link>

        {/* Header */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Contract Number
              </p>

              <h1 className="mt-1 text-2xl font-bold text-gray-900">
                {contract.contract_number}
              </h1>

              <p className="mt-2 text-lg font-semibold text-gray-700">
                {contract.title}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {contract.gig_title}
              </p>
            </div>

            <span
              className={`inline-flex w-fit rounded-full px-4 py-2 text-xs font-bold ${statusClass}`}
            >
              {status.replaceAll("_", " ")}
            </span>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3">
                <Wallet className="text-green-600" size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Your Net Earnings</p>
                <h2 className="text-xl font-bold text-gray-900">
                  {formatMoney(contract.net_amount, contract.currency)}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3">
                <BriefcaseBusiness className="text-blue-600" size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Contract Compensation</p>
                <h2 className="text-xl font-bold text-gray-900">
                  {formatMoney(
                    contract.compensation_amount,
                    contract.currency
                  )}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Contract Information */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-center gap-2">
            <FileText className="text-lime-600" size={21} />
            <h2 className="text-lg font-bold text-gray-900">
              Contract Information
            </h2>
          </div>

          <DetailItem label="Contract Number" value={contract.contract_number} />
          <DetailItem label="Contract Title" value={contract.title} />
          <DetailItem label="GIG Title" value={contract.gig_title} />
          <DetailItem label="Brand" value={contract.brand_name} />
          <DetailItem label="Contract Description" value={contract.description} />
          <DetailItem label="Currency" value={contract.currency} />
        </div>

        {/* Payment Breakdown */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Wallet className="text-lime-600" size={21} />
            <h2 className="text-lg font-bold text-gray-900">
              Payment Breakdown
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Gross Compensation</span>
              <span className="font-semibold text-gray-800">
                {formatMoney(contract.compensation_amount, contract.currency)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Platform Commission ({contract.commission_rate}%)
              </span>
              <span className="font-semibold text-red-600">
                - {formatMoney(contract.commission_amount, contract.currency)}
              </span>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between gap-4">
                <span className="font-bold text-gray-900">Your Net Earnings</span>
                <span className="text-lg font-bold text-green-600">
                  {formatMoney(contract.net_amount, contract.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="text-lime-600" size={21} />
            <h2 className="text-lg font-bold text-gray-900">
              Contract Timeline
            </h2>
          </div>

          <DetailItem
            label="Work Start Date"
            value={formatDate(contract.work_start_date)}
          />
          <DetailItem
            label="Submission Deadline"
            value={formatDate(contract.submission_deadline)}
          />
          <DetailItem
            label="Contract Activated"
            value={formatDate(contract.activated_at)}
          />
          <DetailItem
            label="Contract Completed"
            value={formatDate(contract.completed_at)}
          />
          <DetailItem
            label="Created At"
            value={formatDate(contract.created_at)}
          />
        </div>

        {/* Deliverables */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle className="text-lime-600" size={21} />
            <h2 className="text-lg font-bold text-gray-900">
              Required Deliverables
            </h2>
          </div>

          {deliverables.length > 0 ? (
            <div className="space-y-3">
              {deliverables.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex items-start gap-3 rounded-xl bg-gray-50 p-4"
                >
                  <CheckCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-green-600"
                  />
                  <div>
                    <p className="font-semibold text-gray-800">
                      {item.title || item.name || `Deliverable ${index + 1}`}
                    </p>
                    {item.description && (
                      <p className="mt-1 text-sm text-gray-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No deliverables information available.
            </p>
          )}
        </div>

        {/* Terms */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <FileText className="text-lime-600" size={21} />
            <h2 className="text-lg font-bold text-gray-900">
              Terms and Conditions
            </h2>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {contract.terms_and_conditions || "No additional terms specified."}
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/student/contracts"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Back to My Contracts
          </Link>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock size={15} />
            Last updated: {formatDate(contract.updated_at)}
          </div>
        </div>

      </div>
    </div>
  );
}

export default StudentContractDetails;
