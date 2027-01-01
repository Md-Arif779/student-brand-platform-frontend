
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Users,
  CircleDollarSign,
  Clock,
  FileText,
  ClipboardList,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Send,
  Building2,
} from "lucide-react";

import api from "../../api/axios";

function GigDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gig, setGig] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchGigDetails();
  }, [id]);

  const fetchGigDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/gigs/${id}/`);

      const data =
        response.data?.data ||
        response.data?.gig ||
        response.data;

      setGig(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load GIG details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("access");

    if (!token) {
      navigate("/login", {
        state: { from: `/gigs/${id}` },
      });
      return;
    }

    if (!coverLetter.trim()) {
      setError("Please write your cover letter.");
      return;
    }

    try {
      setApplying(true);

      await api.post(`/gigs/${id}/apply/`, {
        cover_letter: coverLetter.trim(),
      });

      setSuccess("Your application has been submitted successfully!");
      setCoverLetter("");
    } catch (err) {
      const responseData = err.response?.data;

      const message =
        responseData?.message ||
        responseData?.detail ||
        responseData?.error ||
        (typeof responseData === "string" ? responseData : null) ||
        "Application submission failed. Please try again.";

      setError(
        typeof message === "string"
          ? message
          : "Application submission failed. Please check your information."
      );
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-lime-600" />
      </div>
    );
  }

  if (error && !gig) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 text-center">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
        <h2 className="text-2xl font-bold text-slate-900">
          Unable to load GIG
        </h2>
        <p className="mt-3 text-slate-600">{error}</p>

        <button
          onClick={fetchGigDetails}
          className="mt-6 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!gig) return null;

  const deliverables = gig.deliverables_list || gig.deliverables || [];

  const earning =
    gig.student_net_earning ??
    gig.compensation_amount ??
    gig.gross_compensation;

  return (
    <div className="min-h-screen bg-[#F8F9F5]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Main GIG Information */}
          <div className="space-y-6 lg:col-span-2">

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">

              <div className="mb-5 flex flex-wrap items-center gap-2">
                {gig.category_name && (
                  <span className="rounded-full bg-lime-100 px-4 py-1.5 text-xs font-bold text-lime-800">
                    {gig.category_name}
                  </span>
                )}

                <span className="rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold text-blue-700">
                  {gig.work_mode || "REMOTE"}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl">
                {gig.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <Building2 size={17} />
                  {gig.brand_name || "Brand"}
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                  {[gig.area, gig.city, gig.country]
                    .filter(Boolean)
                    .join(", ") || "Location not specified"}
                </span>
              </div>

              <div className="my-8 border-t border-slate-100" />

              <h2 className="mb-4 text-xl font-bold text-slate-900">
                About This GIG
              </h2>

              <p className="whitespace-pre-line leading-8 text-slate-600">
                {gig.description || "No description provided."}
              </p>
            </div>

            {/* Requirements */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <ClipboardList size={22} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Requirements
                </h2>
              </div>

              <p className="whitespace-pre-line leading-8 text-slate-600">
                {gig.requirements || "No specific requirements provided."}
              </p>
            </div>

            {/* Deliverables */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <FileText size={22} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Deliverables
                </h2>
              </div>

              {Array.isArray(deliverables) && deliverables.length > 0 ? (
                <div className="space-y-4">
                  {deliverables.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <h3 className="font-bold text-slate-900">
                        {item.title || `Deliverable ${index + 1}`}
                      </h3>

                      {item.description && (
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {item.description}
                        </p>
                      )}

                      {item.quantity && (
                        <p className="mt-2 text-xs font-semibold text-slate-500">
                          Quantity: {item.quantity}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">
                  No deliverables specified.
                </p>
              )}
            </div>

            {/* Application Form */}
            <div
              id="apply"
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-lime-100 p-3 text-lime-700">
                  <Send size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Apply for This GIG
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Tell the brand why you are suitable for this opportunity.
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} className="shrink-0" />
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-5 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 size={19} className="shrink-0" />
                  {success}
                </div>
              )}

              <form onSubmit={handleApply}>
                <label className="mb-2 block text-sm font-bold text-slate-800">
                  Cover Letter
                </label>

                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={7}
                  placeholder="Introduce yourself, describe your relevant skills and explain why you want to work on this GIG..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 outline-none transition focus:border-lime-500 focus:bg-white"
                  required
                />

                <button
                  type="submit"
                  disabled={applying}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#101C2C] px-6 py-4 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {applying ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Application
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-slate-500">
                  You must be logged in as a verified student to apply.
                </p>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

              <p className="text-sm font-semibold text-slate-500">
                Student Earnings
              </p>

              <div className="mt-2 flex items-center gap-2">
                <CircleDollarSign className="text-lime-600" size={30} />

                <h2 className="text-3xl font-extrabold text-slate-950">
                  {gig.currency || "BDT"}{" "}
                  {earning != null
                    ? Number(earning).toLocaleString()
                    : "Not specified"}
                </h2>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Estimated student net compensation.
              </p>

              <a
                href="#apply"
                className="mt-6 block rounded-xl bg-[#C6F36B] px-5 py-4 text-center font-extrabold text-slate-950 transition hover:bg-lime-400"
              >
                Apply Now
              </a>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold text-slate-900">
                GIG Information
              </h3>

              <div className="space-y-5">

                <InfoItem
                  icon={<BriefcaseBusiness size={19} />}
                  label="Work Mode"
                  value={gig.work_mode || "Not specified"}
                />

                <InfoItem
                  icon={<Users size={19} />}
                  label="Required Students"
                  value={gig.required_students ?? "Not specified"}
                />

                <InfoItem
                  icon={<CalendarDays size={19} />}
                  label="Application Deadline"
                  value={formatDate(gig.application_deadline)}
                />

                <InfoItem
                  icon={<Clock size={19} />}
                  label="Work Start Date"
                  value={formatDate(gig.work_start_date)}
                />

                <InfoItem
                  icon={<CalendarDays size={19} />}
                  label="Submission Deadline"
                  value={formatDate(gig.submission_deadline)}
                />

                <InfoItem
                  icon={<CircleDollarSign size={19} />}
                  label="Compensation Type"
                  value={gig.compensation_type || "Not specified"}
                />

              </div>
            </div>

            <div className="rounded-3xl bg-[#101C2C] p-6 text-white">
              <h3 className="text-lg font-bold">
                Ready to get started?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Explore opportunities, showcase your skills and build your professional experience through ReachKet.
              </p>

              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#C6F36B]"
              >
                Explore More GIGs
                <ArrowLeft size={16} className="rotate-180" />
              </Link>
            </div>

          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>

      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-bold text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export default GigDetails;
