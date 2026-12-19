
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  UserRound,
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  CheckCircle2,
  RotateCcw,
  Download,
  ExternalLink,
  LoaderCircle,
  AlertCircle,
  Paperclip,
  ShieldCheck,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

import api from "../../api/axios";

const statusConfig = {
  SUBMITTED: {
    label: "Submitted",
    className: "bg-blue-100 text-blue-700",
  },
  REVISION_REQUESTED: {
    label: "Revision Requested",
    className: "bg-amber-100 text-amber-700",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-green-100 text-green-700",
  },
};

const formatDate = (value) => {
  if (!value) return "N/A";

  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.detail ||
    "Something went wrong. Please try again."
  );
};

export default function SubmissionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [decision, setDecision] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchSubmission = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/submissions/${id}/`);

      setSubmission(response.data?.data || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSubmission();
  }, [fetchSubmission]);

  const handleReview = async (selectedDecision) => {
    if (!submission || actionLoading) return;

    if (
      selectedDecision === "REQUEST_REVISION" &&
      !reviewNote.trim()
    ) {
      setError("Please write a review note before requesting revision.");
      return;
    }

    const confirmed = window.confirm(
      selectedDecision === "APPROVE"
        ? "Are you sure you want to approve this submission? This will complete the contract."
        : "Are you sure you want to request a revision?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccessMessage("");
      setDecision(selectedDecision);

      const response = await api.post(
        `/submissions/${id}/review/`,
        {
          decision: selectedDecision,
          review_note: reviewNote.trim(),
        }
      );

      if (response.data?.data) {
        setSubmission(response.data.data);
      } else {
        await fetchSubmission();
      }

      setSuccessMessage(
        selectedDecision === "APPROVE"
          ? "Submission approved successfully. The contract has been completed."
          : "Revision requested successfully."
      );

      setReviewNote("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
      setDecision("");
    }
  };

  const getAttachmentUrl = (file) => {
    if (!file) return "#";

    if (file.startsWith("http://") || file.startsWith("https://")) {
      return file;
    }

    return `${api.defaults.baseURL.replace(/\/api\/v1\/?$/, "")}${file.startsWith("/") ? "" : "/"}${file}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-slate-50">
        <LoaderCircle size={34} className="animate-spin text-indigo-600" />
        <p className="text-sm text-slate-500">
          Loading submission details...
        </p>
      </div>
    );
  }

  if (error && !submission) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle size={35} className="mx-auto text-red-500" />

          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Unable to load submission
          </h2>

          <p className="mt-2 text-sm text-red-600">{error}</p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={() => navigate("/brand/submissions")}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Back
            </button>

            <button
              onClick={fetchSubmission}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!submission) return null;

  const status =
    statusConfig[submission.status] || {
      label: submission.status || "Unknown",
      className: "bg-slate-100 text-slate-600",
    };

  const canReview = submission.status === "SUBMITTED";
  const attachments = submission.attachments || [];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div>
          <button
            onClick={() => navigate("/brand/submissions")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back to Submissions
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-slate-500">
                Brand Portal / Collaboration / Work Submissions
              </p>

              <h1 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Submission #{submission.id}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Review submitted work and manage the submission.
              </p>
            </div>

            <span
              className={`inline-flex w-fit items-center rounded-full px-4 py-2 text-sm font-semibold ${status.className}`}
            >
              {status.label}
            </span>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{successMessage}</p>
          </div>
        )}

        {/* Overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Submission ID",
              value: `#${submission.id}`,
              icon: FileText,
            },
            {
              label: "Version",
              value: `Version ${submission.version_number}`,
              icon: RefreshCw,
            },
            {
              label: "Submitted At",
              value: formatDate(submission.submitted_at),
              icon: CalendarDays,
            },
            {
              label: "Contract",
              value:
                submission.contract_number ||
                `#${submission.contract}`,
              icon: BriefcaseBusiness,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 text-slate-500">
                  <Icon size={17} />
                  <span className="text-xs font-medium">{item.label}</span>
                </div>

                <p className="mt-3 break-words text-sm font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">

            {/* Submission Description */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <FileText size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Submission Description
                </h2>
              </div>

              <div className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                {submission.description || "No description provided."}
              </div>
            </section>

            {/* Attachments */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Paperclip size={20} className="text-indigo-600" />
                  <h2 className="font-bold text-slate-900">
                    Attachments
                  </h2>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {attachments.length} Files
                </span>
              </div>

              {attachments.length === 0 ? (
                <div className="rounded-lg bg-slate-50 py-8 text-center">
                  <Paperclip
                    size={27}
                    className="mx-auto text-slate-400"
                  />
                  <p className="mt-2 text-sm text-slate-500">
                    No attachments submitted.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {attachments.map((attachment) => {
                    const fileUrl = getAttachmentUrl(attachment.file);
                    const fileName =
                      attachment.file_name ||
                      attachment.file?.split("/").pop() ||
                      "Attachment";

                    return (
                      <div
                        key={attachment.id}
                        className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-lg bg-indigo-50 p-3">
                            <FileText
                              size={21}
                              className="text-indigo-600"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {fileName}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Uploaded: {formatDate(attachment.uploaded_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 gap-2">
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <ExternalLink size={14} />
                            Preview
                          </a>

                          <a
                            href={fileUrl}
                            download={fileName}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <Download size={14} />
                            Download
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Review Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquare size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Review Information
                </h2>
              </div>

              {submission.review_note ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-700">
                    Brand Review Note
                  </p>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {submission.review_note}
                  </p>

                  {submission.reviewed_at && (
                    <p className="mt-3 text-xs text-slate-500">
                      Reviewed: {formatDate(submission.reviewed_at)}
                    </p>
                  )}
                </div>
              ) : (
                <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                  No review note available.
                </p>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Student Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Student Information
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500">Submitted By</p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                    {submission.submitted_by_name || "Student"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Student ID</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    #{submission.submitted_by}
                  </p>
                </div>
              </div>
            </section>

            {/* Contract Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <BriefcaseBusiness size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Contract Information
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500">Contract Number</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {submission.contract_number || `#${submission.contract}`}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Contract ID</p>
                  <p className="mt-1 text-sm text-slate-800">
                    #{submission.contract}
                  </p>
                </div>
              </div>
            </section>

            {/* Timeline */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Clock size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Timeline
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                    <p className="text-xs font-semibold text-slate-700">
                      Submitted
                    </p>
                  </div>

                  <p className="ml-5 mt-1 text-xs text-slate-500">
                    {formatDate(submission.submitted_at)}
                  </p>
                </div>

                {submission.reviewed_at && (
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                      <p className="text-xs font-semibold text-slate-700">
                        Reviewed
                      </p>
                    </div>

                    <p className="ml-5 mt-1 text-xs text-slate-500">
                      {formatDate(submission.reviewed_at)}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Review Actions */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck size={20} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Review Submission
                </h2>
              </div>

              {canReview ? (
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Review Note
                    </label>

                    <textarea
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      rows={4}
                      placeholder="Write feedback for the student..."
                      className="w-full resize-y rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <p className="mt-1 text-xs text-slate-400">
                      Required when requesting revision.
                    </p>
                  </div>

                  <button
                    onClick={() => handleReview("APPROVE")}
                    disabled={actionLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                  >
                    {actionLoading && decision === "APPROVE" ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={17} />
                    )}
                    Approve Submission
                  </button>

                  <button
                    onClick={() => handleReview("REQUEST_REVISION")}
                    disabled={actionLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
                  >
                    {actionLoading && decision === "REQUEST_REVISION" ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <RotateCcw size={17} />
                    )}
                    Request Revision
                  </button>

                  {submission.version_number >= 2 && (
                    <p className="text-xs leading-5 text-amber-700">
                      This is the second submission version. Another revision
                      request is not allowed by the current backend rules.
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-slate-50 p-4 text-center">
                  {submission.status === "APPROVED" ? (
                    <CheckCircle2
                      size={27}
                      className="mx-auto text-green-600"
                    />
                  ) : (
                    <Clock
                      size={27}
                      className="mx-auto text-amber-600"
                    />
                  )}

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {submission.status === "APPROVED"
                      ? "Submission Approved"
                      : "Waiting for Student"}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {submission.status === "APPROVED"
                      ? "This submission has been approved and the contract is completed."
                      : "The student needs to submit the revised work before another review."}
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
