
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  BriefcaseBusiness,
  CircleDollarSign,
  Clock,
  FileText,
  ClipboardList,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Send,
} from "lucide-react";

import api from "../../api/axios";

const statusStyles = {
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  PUBLISHED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CHANGES_REQUIRED: "bg-orange-100 text-orange-700",
  PAUSED: "bg-orange-100 text-orange-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-gray-100 text-gray-700",
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMoney = (amount, currency = "BDT") => {
  if (amount === null || amount === undefined) return "Not specified";

  return `${currency} ${Number(amount).toLocaleString("en-BD")}`;
};

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
      {Icon && (
        <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
          <Icon size={18} />
        </div>
      )}

      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value || "Not specified"}
        </p>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Icon size={19} />
        </div>
        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
      </div>

      {children}
    </section>
  );
}

export default function GigDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const fetchGigDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/brand/gigs/${id}/`);

      const result =
        response?.data?.data ??
        response?.data;

      setGig(result);
    } catch (err) {
      console.error("GIG details error:", err);

      setError(
        err?.response?.data?.message ||
        "Unable to load GIG details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForReview = async () => {
    try {
      setSubmitting(true);
      setSubmitError("");
      setSubmitMessage("");

      await api.post(`/brand/gigs/${id}/submit/`);

      setSubmitMessage(
        "GIG successfully submitted for admin review."
      );

      await fetchGigDetails();
    } catch (err) {
      console.error("GIG submission error:", err);

      const data = err?.response?.data;

      const errorMessage =
        data?.message ||
        data?.detail ||
        (data?.errors
          ? Object.values(data.errors).flat().join(" ")
          : null) ||
        "Unable to submit GIG for review.";

      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchGigDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-blue-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading GIG details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !gig) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <button
          onClick={() => navigate("/brand/gigs")}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to My GIGs
        </button>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" size={35} />

          <p className="mt-3 font-semibold text-red-700">
            {error || "GIG not found."}
          </p>

          <button
            onClick={fetchGigDetails}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const location = [gig.area, gig.city, gig.country]
    .filter(Boolean)
    .join(", ");

  const status = gig.status || "UNKNOWN";

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate("/brand/gigs")}
          className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to My GIGs
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchGigDetails}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {["DRAFT", "CHANGES_REQUIRED"].includes(status) && (
            <button
              onClick={handleSubmitForReview}
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}

              {submitting ? "Submitting..." : "Submit for Review"}
            </button>
          )}
        </div>
      </div>

      {/* Submission Messages */}
      {submitMessage && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {submitMessage}
        </div>
      )}

      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {submitError}
        </div>
      )}

      {/* Title */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600">
              {gig.category_name || "GIG Campaign"}
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
              {gig.title}
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              GIG ID: #{gig.id}
              {gig.brand_name ? ` • ${gig.brand_name}` : ""}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              statusStyles[status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {status.replaceAll("_", " ")}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            label="GIG Type"
            value={gig.gig_type?.replaceAll("_", " ") || "Not specified"}
            icon={BriefcaseBusiness}
          />

          <InfoItem
            label="Work Mode"
            value={gig.work_mode}
            icon={MapPin}
          />

          <InfoItem
            label="Required Students"
            value={gig.required_students}
            icon={Users}
          />

          <InfoItem
            label="Applicant Limit"
            value={gig.applicant_limit ?? "Unlimited"}
            icon={Users}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="GIG Description" icon={FileText}>
            <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
              {gig.description || "No description provided."}
            </p>
          </Section>

          <Section title="Requirements & Skills" icon={ClipboardList}>
            <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
              {gig.requirements || "No requirements specified."}
            </p>
          </Section>

          <Section title="Deliverables" icon={ClipboardList}>
            {gig.deliverables_list?.length > 0 ? (
              <div className="space-y-3">
                {gig.deliverables_list.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="rounded-xl border border-gray-100 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-gray-800">
                        {item.title || `Deliverable ${index + 1}`}
                      </h3>

                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                        Qty: {item.quantity ?? 1}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-2 text-sm text-gray-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="whitespace-pre-line text-sm text-gray-600">
                {gig.deliverables || "No deliverables specified."}
              </p>
            )}
          </Section>

          <Section title="Policies & Terms" icon={FileText}>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Payment Terms
                </h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                  {gig.payment_terms || "Not specified"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Revision Policy
                </h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                  {gig.revision_policy || "Not specified"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Cancellation Rules
                </h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                  {gig.cancellation_rules || "Not specified"}
                </p>
              </div>
            </div>
          </Section>
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          <Section title="Compensation" icon={CircleDollarSign}>
            <div className="space-y-4">
              <InfoItem
                label="Compensation Type"
                value={gig.compensation_type?.replaceAll("_", " ")}
              />

              <InfoItem
                label="Gross Compensation"
                value={formatMoney(
                  gig.gross_compensation ?? gig.compensation_amount,
                  gig.currency
                )}
              />

              {gig.commission_rate !== null &&
                gig.commission_rate !== undefined && (
                  <InfoItem
                    label="Commission Rate"
                    value={`${gig.commission_rate}%`}
                  />
                )}

              {gig.commission_amount !== null &&
                gig.commission_amount !== undefined && (
                  <InfoItem
                    label="Commission Amount"
                    value={formatMoney(gig.commission_amount, gig.currency)}
                  />
                )}

              {gig.student_net_earning !== null &&
                gig.student_net_earning !== undefined && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                    <p className="text-xs font-medium text-green-700">
                      Student Net Earning
                    </p>
                    <p className="mt-1 text-xl font-bold text-green-800">
                      {formatMoney(gig.student_net_earning, gig.currency)}
                    </p>
                  </div>
                )}
            </div>
          </Section>

          <Section title="Timeline" icon={CalendarDays}>
            <div className="space-y-4">
              <InfoItem
                label="Application Deadline"
                value={formatDate(gig.application_deadline)}
                icon={Clock}
              />

              <InfoItem
                label="Work Start Date"
                value={formatDate(gig.work_start_date)}
                icon={CalendarDays}
              />

              <InfoItem
                label="Submission Deadline"
                value={formatDate(gig.submission_deadline)}
                icon={CalendarDays}
              />
            </div>
          </Section>

          <Section title="Location" icon={MapPin}>
            <p className="text-sm leading-6 text-gray-600">
              {location || "Location not specified"}
            </p>
          </Section>

          <Section title="GIG Information" icon={FileText}>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Created</span>
                <span className="font-medium text-gray-800">
                  {formatDate(gig.created_at)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Last Updated</span>
                <span className="font-medium text-gray-800">
                  {formatDate(gig.updated_at)}
                </span>
              </div>

              {gig.reviewed_at && (
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Reviewed</span>
                  <span className="font-medium text-gray-800">
                    {formatDate(gig.reviewed_at)}
                  </span>
                </div>
              )}

              {gig.moderation_note && (
                <div className="rounded-lg bg-yellow-50 p-3">
                  <p className="font-semibold text-yellow-800">
                    Moderation Note
                  </p>
                  <p className="mt-1 text-yellow-700">
                    {gig.moderation_note}
                  </p>
                </div>
              )}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
