
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  CircleDollarSign,
  Clock,
  FileText,
  LoaderCircle,
  RefreshCw,
  ArrowRight,
  Wallet,
  Send,
  Inbox,
  Pencil,
} from "lucide-react";

import api from "../../api/axios";

// ---------------------------------------------
// Helpers
// ---------------------------------------------

function getResponseData(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong. Please try again.";
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  const errors = data.errors || data.data || data;

  if (typeof errors === "object") {
    return Object.entries(errors)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : typeof messages === "string"
            ? messages
            : JSON.stringify(messages);

        return `${field.replaceAll("_", " ")}: ${message}`;
      })
      .join("\n");
  }

  return "Unable to complete the request.";
}

function formatDate(date) {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMoney(amount, currency = "BDT") {
  const value = Number(amount);

  if (Number.isNaN(value)) {
    return `${currency} ${amount}`;
  }

  return `${currency} ${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getGigList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

// ---------------------------------------------
// Reusable Components
// ---------------------------------------------

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value || "Not specified"}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------
// Drafts Page
// ---------------------------------------------

export default function Drafts() {
  const navigate = useNavigate();

  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [action, setAction] = useState({
    id: null,
    type: "",
  });

  // ---------------------------------------------
  // Fetch Drafts
  // ---------------------------------------------

  const fetchDrafts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/brand/gigs/");
      const data = getResponseData(response);

      const allGigs = getGigList(data);

      const draftGigs = allGigs.filter(
        (gig) => gig.status === "DRAFT"
      );

      setDrafts(draftGigs);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDrafts();
  }, [fetchDrafts]);

  // ---------------------------------------------
  // Edit GIG
  // ---------------------------------------------

  const handleEditGig = (gig) => {
    navigate(`/brand/gigs/create?id=${gig.id}`);
  };

  // ---------------------------------------------
  // Continue to Payment
  // ---------------------------------------------

  const handleContinueToPayment = async (gig) => {
    try {
      setAction({
        id: gig.id,
        type: "payment",
      });

      setError("");

      const response = await api.post(
        `/payments/gig-funding/${gig.id}/`
      );

      const data = getResponseData(response);

      const checkoutUrl =
        data?.checkout_url ||
        data?.gateway_page_url ||
        data?.data?.checkout_url;

      if (!checkoutUrl) {
        throw new Error(
          "Payment checkout URL was not returned by the server."
        );
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAction({
        id: null,
        type: "",
      });
    }
  };

  // ---------------------------------------------
  // Submit for Review
  // ---------------------------------------------

  const handleSubmitForReview = async (gig) => {
    const confirmed = window.confirm(
      `Are you sure you want to submit "${gig.title}" for review?`
    );

    if (!confirmed) return;

    try {
      setAction({
        id: gig.id,
        type: "submit",
      });

      setError("");

      await api.post(`/brand/gigs/${gig.id}/submit/`);

      setDrafts((previous) =>
        previous.filter((item) => item.id !== gig.id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAction({
        id: null,
        type: "",
      });
    }
  };

  // ---------------------------------------------
  // Render
  // ---------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <BriefcaseBusiness size={17} />
            Campaign Management
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                GIG Drafts
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Manage your saved GIGs and continue where you left off.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDrafts}
              disabled={loading || action.id !== null}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-white p-3 text-indigo-600">
              <FileText size={24} />
            </div>

            <div>
              <p className="text-sm font-medium text-indigo-600">
                Saved Drafts
              </p>

              <p className="mt-1 text-2xl font-bold text-indigo-900">
                {loading ? "—" : drafts.length}
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white">
            <LoaderCircle
              size={32}
              className="animate-spin text-indigo-600"
            />

            <p className="mt-4 text-sm font-medium text-gray-500">
              Loading your drafts...
            </p>
          </div>
        ) : drafts.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 text-center">
            <div className="rounded-2xl bg-gray-100 p-5 text-gray-400">
              <Inbox size={36} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-gray-900">
              No GIG drafts found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
              Your saved GIG drafts will appear here. Create a new GIG and
              save it as a draft to continue later.
            </p>

            <button
              type="button"
              onClick={() => navigate("/brand/gigs/create")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <BriefcaseBusiness size={17} />
              Create New GIG
            </button>
          </div>
        ) : (
          /* Draft List */
          <div className="space-y-5">
            {drafts.map((gig) => {
              const isPaymentLoading =
                action.id === gig.id &&
                action.type === "payment";

              const isSubmitLoading =
                action.id === gig.id &&
                action.type === "submit";

              const isIndividual =
                gig.gig_type === "INDIVIDUAL";

              const isActionRunning =
                action.id !== null;

              return (
                <div
                  key={gig.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="p-5 md:p-6">

                    {/* Card Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Draft
                          </span>

                          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                            {isIndividual
                              ? "Individual GIG"
                              : "Membership GIG"}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold text-gray-900">
                          {gig.title}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          {gig.category_name ||
                            gig.category?.name ||
                            "Uncategorized"}
                        </p>
                      </div>

                      <div className="shrink-0 text-left sm:text-right">
                        <p className="text-xs text-gray-500">
                          GIG ID
                        </p>

                        <p className="mt-1 font-semibold text-gray-800">
                          #{gig.id}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    {gig.description && (
                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-600">
                        {gig.description}
                      </p>
                    )}

                    {/* Information */}
                    <div className="mt-6 grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                      <InfoItem
                        icon={CircleDollarSign}
                        label="Compensation"
                        value={formatMoney(
                          gig.compensation_amount,
                          gig.currency
                        )}
                      />

                      <InfoItem
                        icon={BriefcaseBusiness}
                        label="Compensation Type"
                        value={
                          gig.compensation_type === "PER_STUDENT"
                            ? "Per Student"
                            : "Total Budget"
                        }
                      />

                      <InfoItem
                        icon={CalendarDays}
                        label="Application Deadline"
                        value={formatDate(
                          gig.application_deadline
                        )}
                      />

                      <InfoItem
                        icon={Clock}
                        label="Created Date"
                        value={formatDate(gig.created_at)}
                      />
                    </div>

                    {/* Footer */}
                    <div className="mt-6 flex flex-col justify-between gap-4 border-t border-gray-100 pt-5 lg:flex-row lg:items-center">
                      <div className="text-xs text-gray-500">
                        {gig.required_students || 1} student(s) required
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">

                        {/* Edit GIG */}
                        <button
                          type="button"
                          disabled={isActionRunning}
                          onClick={() => handleEditGig(gig)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Pencil size={17} />
                          Edit GIG
                        </button>

                        {/* Individual: Payment */}
                        {isIndividual ? (
                          <button
                            type="button"
                            disabled={isActionRunning}
                            onClick={() =>
                              handleContinueToPayment(gig)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isPaymentLoading ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Wallet size={17} />
                            )}

                            Continue to Payment

                            {!isPaymentLoading && (
                              <ArrowRight size={16} />
                            )}
                          </button>
                        ) : (
                          /* Membership: Submit */
                          <button
                            type="button"
                            disabled={isActionRunning}
                            onClick={() =>
                              handleSubmitForReview(gig)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSubmitLoading ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Send size={17} />
                            )}

                            Submit for Review
                          </button>
                        )}

                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
