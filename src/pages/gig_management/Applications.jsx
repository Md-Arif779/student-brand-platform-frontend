
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  BriefcaseBusiness,
  RefreshCw,
  Search,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  UserRound,
  Eye,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ClipboardCheck,
  X,
} from "lucide-react";

import api from "../../api/axios";

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SHORTLISTED: "bg-blue-100 text-blue-700",
  ELIGIBILITY_COMPLETED: "bg-green-100 text-green-700",
  HIRED: "bg-emerald-100 text-emerald-700",
  HIRING_REJECTED: "bg-red-100 text-red-700",
  ACCEPTED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
};

const statusOptions = [
  "ALL",
  "PENDING",
  "SHORTLISTED",
  "ELIGIBILITY_COMPLETED",
  "HIRED",
  "HIRING_REJECTED",
];

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat()[0];

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  if (!error?.response) {
    return "Cannot connect to the server. Please check your backend.";
  }

  return "Something went wrong. Please try again.";
}

function getProfile(application) {
  return application?.student_profile || {};
}

function getStudentName(application) {
  return getProfile(application).full_name || "Student";
}

function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function Applications() {
  const [gigs, setGigs] = useState([]);
  const [selectedGig, setSelectedGig] = useState("");
  const [applications, setApplications] = useState([]);

  const [gigLoading, setGigLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("ALL");
  const [expandedApplication, setExpandedApplication] = useState(null);

  const [actionLoading, setActionLoading] = useState(null);
  const [eligibilityApplication, setEligibilityApplication] = useState(null);
  const [brandNote, setBrandNote] = useState("");

  // Load Brand GIGs
  const fetchGigs = useCallback(async () => {
    try {
      setGigLoading(true);
      setError("");

      const response = await api.get("/brand/gigs/");

      const responseData =
        response?.data?.data ?? response?.data;

      const gigList = getList(responseData);

      setGigs(gigList);

      if (gigList.length > 0) {
        setSelectedGig((previous) => {
          const stillExists = gigList.some(
            (gig) => String(gig.id) === String(previous)
          );

          return stillExists
            ? previous
            : String(gigList[0].id);
        });
      } else {
        setSelectedGig("");
        setApplications([]);
      }
    } catch (err) {
      console.error("Brand GIG loading error:", err);
      setError(getErrorMessage(err));
    } finally {
      setGigLoading(false);
    }
  }, []);

  // Load applicants for selected GIG
  const fetchApplications = useCallback(
    async (isRefresh = false) => {
      if (!selectedGig) {
        setApplications([]);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setApplicationLoading(true);
        }

        setActionError("");

        const response = await api.get(
          `/brand/gigs/${selectedGig}/applications/`
        );

        const responseData =
          response?.data?.data ?? response?.data;

        const applicationList = getList(responseData);

        setApplications(applicationList);
      } catch (err) {
        console.error("Applicants loading error:", err);
        setActionError(getErrorMessage(err));
        setApplications([]);
      } finally {
        setApplicationLoading(false);
        setRefreshing(false);
      }
    },
    [selectedGig]
  );

  useEffect(() => {
    fetchGigs();
  }, [fetchGigs]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Shortlist applicant
  const handleShortlist = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to shortlist this student?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(applicationId);
      setActionError("");
      setSuccessMessage("");

      await api.post(
        `/brand/applications/${applicationId}/shortlist/`
      );

      await fetchApplications(true);

      setSuccessMessage(
        "Student has been shortlisted successfully."
      );
    } catch (err) {
      console.error("Shortlist error:", err);
      setActionError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  // Complete eligibility
  const handleCompleteEligibility = async () => {
    if (!eligibilityApplication) return;

    const applicationId = eligibilityApplication.id;

    try {
      setActionLoading(applicationId);
      setActionError("");
      setSuccessMessage("");

      await api.post(
        `/brand/applications/${applicationId}/complete-eligibility/`,
        {
          brand_note: brandNote.trim(),
        }
      );

      setEligibilityApplication(null);
      setBrandNote("");

      await fetchApplications(true);

      setSuccessMessage(
        "Eligibility verification completed successfully."
      );
    } catch (err) {
      console.error("Eligibility completion error:", err);
      setActionError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  // Search and status filtering
  const filteredApplications = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesStatus =
        activeStatus === "ALL" ||
        application.status === activeStatus;

      const profile = getProfile(application);

      const studentName = (
        profile.full_name || ""
      ).toLowerCase();

      const gigTitle = (
        application.gig_title || ""
      ).toLowerCase();

      const matchesSearch =
        !searchText ||
        studentName.includes(searchText) ||
        gigTitle.includes(searchText) ||
        String(application.id).includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [applications, activeStatus, search]);

  const statusCount = (status) => {
    if (status === "ALL") return applications.length;

    return applications.filter(
      (application) => application.status === status
    ).length;
  };

  const selectedGigData = gigs.find(
    (gig) => String(gig.id) === String(selectedGig)
  );

  const summaryCards = [
    {
      label: "Total Applicants",
      count: statusCount("ALL"),
      color: "text-blue-600",
      icon: Users,
    },
    {
      label: "Pending",
      count: statusCount("PENDING"),
      color: "text-yellow-600",
      icon: UserRound,
    },
    {
      label: "Shortlisted",
      count: statusCount("SHORTLISTED"),
      color: "text-indigo-600",
      icon: CheckCircle2,
    },
    {
      label: "Eligibility Completed",
      count: statusCount("ELIGIBILITY_COMPLETED"),
      color: "text-green-600",
      icon: ClipboardCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Users size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                GIG Applications
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Review applicants and manage your student selection process.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchApplications(true)}
            disabled={!selectedGig || applicationLoading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* GIG Selector */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <BriefcaseBusiness
              size={19}
              className="text-blue-600"
            />

            <h2 className="font-bold text-slate-900">
              Select Campaign
            </h2>
          </div>

          {gigLoading ? (
            <p className="text-sm text-slate-500">
              Loading your GIGs...
            </p>
          ) : gigs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No GIGs available. Create a GIG first.
            </p>
          ) : (
            <select
              value={selectedGig}
              onChange={(e) => {
                setSelectedGig(e.target.value);
                setActiveStatus("ALL");
                setSearch("");
                setExpandedApplication(null);
                setActionError("");
                setSuccessMessage("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {gigs.map((gig) => (
                <option key={gig.id} value={String(gig.id)}>
                  #{gig.id} - {gig.title}
                </option>
              ))}
            </select>
          )}

          {selectedGigData && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>
                Status: {selectedGigData.status}
              </span>

              <span>
                Category: {selectedGigData.category_name || "N/A"}
              </span>
            </div>
          )}
        </div>

        {/* GIG Loading Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />

            <div>
              <p className="font-semibold">
                Unable to load GIGs
              </p>

              <p className="mt-1">{error}</p>

              <button
                type="button"
                onClick={fetchGigs}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />

            <p>{actionError}</p>

            <button
              type="button"
              onClick={() => setActionError("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            {successMessage}
          </div>
        )}

        {/* Summary Cards */}
        {selectedGig && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {item.label}
                    </p>

                    <Icon size={21} className={item.color} />
                  </div>

                  <h2 className="mt-3 text-3xl font-bold text-slate-900">
                    {item.count}
                  </h2>
                </div>
              );
            })}
          </div>
        )}

        {/* Search and Filters */}
        {selectedGig && (
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="relative mb-5">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name or application ID..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setActiveStatus(status)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    activeStatus === status
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {status === "ALL"
                    ? "All"
                    : status.replaceAll("_", " ")}
                  {" "}({statusCount(status)})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Applicants Loading */}
        {applicationLoading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-16">
            <LoaderCircle
              size={35}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading applicants...
            </p>
          </div>
        )}

        {/* Applicant List */}
        {!applicationLoading && selectedGig && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Applicants
              </h2>

              <span className="text-sm text-slate-500">
                {filteredApplications.length} applicant(s)
              </span>
            </div>

            {filteredApplications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
                <Users
                  size={42}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  No applicants found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  No applications match your selected GIG or filter.
                </p>
              </div>
            ) : (
              filteredApplications.map((application) => {
                const profile = getProfile(application);

                const isExpanded =
                  expandedApplication === application.id;

                const isActionLoading =
                  actionLoading === application.id;

                return (
                  <div
                    key={application.id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
                  >
                    <div className="p-5">

                      {/* Applicant Header */}
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 gap-4">
                          {profile.profile_photo ? (
                            <img
                              src={profile.profile_photo}
                              alt={getStudentName(application)}
                              className="h-14 w-14 shrink-0 rounded-full border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                              <UserRound size={26} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-slate-900">
                              {getStudentName(application)}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              Application #{application.id}
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                              Applied: {formatDate(application.applied_at)}
                            </p>

                            <span
                              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                statusStyles[application.status] ||
                                "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {application.status?.replaceAll("_", " ")}
                            </span>
                          </div>
                        </div>

                        {/* Applicant Actions */}
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedApplication(
                                isExpanded ? null : application.id
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye size={16} />

                            {isExpanded ? "Hide Profile" : "View Profile"}

                            {isExpanded ? (
                              <ChevronUp size={15} />
                            ) : (
                              <ChevronDown size={15} />
                            )}
                          </button>

                          {application.status === "PENDING" && (
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() =>
                                handleShortlist(application.id)
                              }
                              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                              {isActionLoading ? (
                                <LoaderCircle
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <CheckCircle2 size={16} />
                              )}

                              Shortlist
                            </button>
                          )}

                          {application.status === "SHORTLISTED" && (
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() => {
                                setEligibilityApplication(application);
                                setBrandNote("");
                              }}
                              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                            >
                              <ClipboardCheck size={16} />
                              Complete Eligibility
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Cover Letter */}
                      <div className="mt-5 rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Cover Letter
                        </p>

                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                          {application.cover_letter ||
                            "No cover letter provided."}
                        </p>
                      </div>

                      {/* Expanded Student Profile */}
                      {isExpanded && (
                        <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">

                          {/* Student Bio and Skills */}
                          <div>
                            <h4 className="flex items-center gap-2 font-bold text-slate-900">
                              <UserRound
                                size={18}
                                className="text-blue-600"
                              />
                              Student Profile
                            </h4>

                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                              {profile.bio || "No bio available."}
                            </p>

                            {Array.isArray(profile.skills) &&
                              profile.skills.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {profile.skills.map((skill, index) => (
                                    <span
                                      key={skill.id || index}
                                      className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                                    >
                                      {typeof skill === "string"
                                        ? skill
                                        : skill.name || skill.title || "Skill"}
                                    </span>
                                  ))}
                                </div>
                              )}
                          </div>

                          {/* University Verification */}
                          <div className="rounded-xl border border-slate-200 p-4">
                            <h4 className="flex items-center gap-2 font-bold text-slate-900">
                              <GraduationCap
                                size={19}
                                className="text-blue-600"
                              />
                              University Verification
                            </h4>

                            {profile.verification ? (
                              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                  <p className="text-xs text-slate-400">
                                    University
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-slate-800">
                                    {profile.verification.university_name || "N/A"}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-slate-400">
                                    Department
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-slate-800">
                                    {profile.verification.department || "N/A"}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-slate-400">
                                    Verification Status
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-slate-800">
                                    {profile.verification.status || "N/A"}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-slate-400">
                                    Graduation Year
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-slate-800">
                                    {profile.verification.graduation_year || "N/A"}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <p className="mt-3 text-sm text-slate-500">
                                Verification information is unavailable.
                              </p>
                            )}
                          </div>

                          {/* Education */}
                          <div>
                            <h4 className="flex items-center gap-2 font-bold text-slate-900">
                              <GraduationCap
                                size={18}
                                className="text-blue-600"
                              />
                              Education
                            </h4>

                            {Array.isArray(profile.educations) &&
                            profile.educations.length > 0 ? (
                              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                                {profile.educations.map((education, index) => (
                                  <div
                                    key={education.id || index}
                                    className="rounded-xl border border-slate-200 p-4"
                                  >
                                    <p className="font-semibold text-slate-900">
                                      {education.degree ||
                                        education.education_type ||
                                        "Education"}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-600">
                                      {education.institution_name ||
                                        education.university_name ||
                                        "Institution not specified"}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                      {education.department_name ||
                                        "Department not specified"}
                                    </p>

                                    <p className="mt-2 text-xs text-slate-400">
                                      {education.start_year || "N/A"}
                                      {" - "}
                                      {education.is_current
                                        ? "Present"
                                        : education.end_year || "N/A"}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-slate-500">
                                No education information available.
                              </p>
                            )}
                          </div>

                          {/* Interests */}
                          {Array.isArray(profile.interests) &&
                            profile.interests.length > 0 && (
                              <div>
                                <h4 className="font-bold text-slate-900">
                                  Interests
                                </h4>

                                <div className="mt-2 flex flex-wrap gap-2">
                                  {profile.interests.map((interest, index) => (
                                    <span
                                      key={interest.id || index}
                                      className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700"
                                    >
                                      {interest.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Portfolio */}
                          <div>
                            <h4 className="font-bold text-slate-900">
                              Portfolio
                            </h4>

                            {Array.isArray(profile.portfolio_items) &&
                            profile.portfolio_items.length > 0 ? (
                              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                                {profile.portfolio_items.map((item, index) => (
                                  <div
                                    key={item.id || index}
                                    className="rounded-xl border border-slate-200 p-4"
                                  >
                                    <p className="font-semibold text-slate-900">
                                      {item.title}
                                    </p>

                                    <p className="mt-2 text-sm text-slate-600">
                                      {item.description || "No description."}
                                    </p>

                                    {item.project_url && (
                                      <a
                                        href={item.project_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                                      >
                                        View Project
                                        <ExternalLink size={14} />
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-slate-500">
                                No public portfolio items available.
                              </p>
                            )}
                          </div>

                          {/* Social Profiles */}
                          {Array.isArray(profile.social_profiles) &&
                            profile.social_profiles.length > 0 && (
                              <div>
                                <h4 className="font-bold text-slate-900">
                                  Social Profiles
                                </h4>

                                <div className="mt-2 flex flex-wrap gap-3">
                                  {profile.social_profiles.map((social, index) => (
                                    <a
                                      key={social.id || index}
                                      href={social.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                                    >
                                      {social.platform}
                                      <ExternalLink size={13} />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Introduction Video */}
                          {profile.profile_media?.introduction_video && (
                            <div>
                              <h4 className="font-bold text-slate-900">
                                Introduction Video
                              </h4>

                              <a
                                href={profile.profile_media.introduction_video}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
                              >
                                View Introduction Video
                                <ExternalLink size={14} />
                              </a>
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Eligibility Modal */}
        {eligibilityApplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Complete Eligibility
                </h3>

                <button
                  type="button"
                  onClick={() => setEligibilityApplication(null)}
                  disabled={actionLoading !== null}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Complete the eligibility review for{" "}
                <strong>
                  {getStudentName(eligibilityApplication)}
                </strong>.
              </p>

              <label className="mt-5 block text-sm font-semibold text-slate-700">
                Brand Note (Optional)
              </label>

              <textarea
                value={brandNote}
                onChange={(e) => setBrandNote(e.target.value)}
                rows={4}
                placeholder="Write your eligibility review note..."
                className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEligibilityApplication(null)}
                  disabled={actionLoading !== null}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleCompleteEligibility}
                  disabled={actionLoading !== null}
                  className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {actionLoading !== null ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <ClipboardCheck size={16} />
                  )}

                  Complete Eligibility
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Applications;
