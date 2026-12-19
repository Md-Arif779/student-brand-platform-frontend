
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GraduationCap,
  BriefcaseBusiness,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Users,
  MapPin,
  CalendarDays,
  Eye,
  CheckCircle2,
  Filter,
  X,
  Mail,
  Phone,
  Globe,
  BookOpen,
  Award,
  FolderOpen,
  ExternalLink,
  ShieldCheck,
  UserRound,
  Video,
  Link as LinkIcon,
} from "lucide-react";

import api from "../../api/axios";

const getList = (response) => {
  const data = response?.data?.data ?? response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStudentName = (application) => {
  const profile = application?.student_profile;

  return (
    profile?.full_name ||
    profile?.user?.full_name ||
    profile?.user?.username ||
    "Student"
  );
};

const getInitials = (name = "") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
};

const getText = (value) => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object") {
    return (
      value.name ||
      value.title ||
      value.label ||
      value.institution_name ||
      value.university_name ||
      value.platform ||
      ""
    );
  }

  return "";
};

const getStatusLabel = (status) => {
  if (!status) return "Not available";

  return String(status)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function DetailSection({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
          <Icon size={18} />
        </div>

        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>

      {children}
    </section>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function StudentProfileModal({ student, onClose }) {
  if (!student) return null;

  const profile = student.student_profile || {};
  const name = getStudentName(student);

  const educationList = Array.isArray(profile.educations)
    ? profile.educations
    : [];

  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : [];

  const portfolioItems = Array.isArray(profile.portfolio_items)
    ? profile.portfolio_items
    : [];

  const socialProfiles = Array.isArray(profile.social_profiles)
    ? profile.social_profiles
    : [];

  const profileMedia = Array.isArray(profile.profile_media)
    ? profile.profile_media
    : [];

  const verification = profile.verification || {};

  const photo = profile.profile_photo;

  const email =
    profile.email ||
    profile.user?.email ||
    profile.user?.username;

  const phone =
    profile.phone ||
    profile.phone_number ||
    profile.user?.phone;

  const location = [
    profile.area,
    profile.city,
    profile.country,
  ]
    .filter(Boolean)
    .join(", ");

  const verificationStatus =
    verification.status ||
    verification.verification_status ||
    (verification.is_verified ? "VERIFIED" : "");

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-profile-title"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-gray-50 shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Student Profile
            </p>
            <h2
              id="student-profile-title"
              className="mt-1 text-lg font-bold text-gray-900"
            >
              Student Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={21} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto p-4 sm:p-6">
          {/* Profile Overview */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {photo ? (
                <img
                  src={photo}
                  alt={name}
                  className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-2xl font-bold text-blue-700 shadow-sm">
                  {getInitials(name) || "S"}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold text-gray-900">
                    {name}
                  </h3>

                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                    <CheckCircle2 size={13} />
                    Hired
                  </span>
                </div>

                <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                  <GraduationCap size={16} />
                  {educationList[0]?.university_name ||
                    educationList[0]?.institution_name ||
                    "University not provided"}
                </p>

                {location && (
                  <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                    <MapPin size={15} />
                    {location}
                  </p>
                )}
              </div>
            </div>

            {profile.bio && (
              <div className="mt-5 border-t border-blue-100 pt-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  About Student
                </p>
                <p className="whitespace-pre-line text-sm leading-6 text-gray-700">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Personal Information */}
            <DetailSection icon={UserRound} title="Personal Information">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem label="Full Name" value={name} />
                <InfoItem label="Email" value={email} />
                <InfoItem label="Phone" value={phone} />
                <InfoItem label="City" value={profile.city} />
                <InfoItem label="Country" value={profile.country} />
                <InfoItem label="Area" value={profile.area} />
              </div>
            </DetailSection>

            {/* Verification */}
            <DetailSection icon={ShieldCheck} title="University Verification">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-600">
                    Verification Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      String(verificationStatus).toUpperCase() === "VERIFIED" ||
                      String(verificationStatus).toUpperCase() === "APPROVED"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {getStatusLabel(verificationStatus || "Not available")}
                  </span>
                </div>

                <InfoItem
                  label="University"
                  value={verification.university_name}
                />

                <InfoItem
                  label="Student ID"
                  value={
                    verification.student_id ||
                    verification.student_id_number
                  }
                />

                {!verificationStatus && (
                  <p className="text-xs text-gray-500">
                    Verification details were not provided by the API.
                  </p>
                )}
              </div>
            </DetailSection>
          </div>

          {/* Education */}
          <div className="mt-4">
            <DetailSection icon={BookOpen} title="Education">
              {educationList.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No education information available.
                </p>
              ) : (
                <div className="space-y-4">
                  {educationList.map((education, index) => (
                    <div
                      key={education.id || index}
                      className="rounded-lg bg-gray-50 p-4"
                    >
                      <h4 className="font-semibold text-gray-900">
                        {education.degree ||
                          education.degree_name ||
                          education.program ||
                          "Education"}
                      </h4>

                      <p className="mt-1 text-sm text-blue-700">
                        {education.university_name ||
                          education.institution_name ||
                          "Institution not provided"}
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <InfoItem
                          label="Department"
                          value={education.department}
                        />
                        <InfoItem
                          label="Subject"
                          value={education.subject}
                        />
                        <InfoItem
                          label="Session"
                          value={education.session}
                        />
                        <InfoItem
                          label="CGPA"
                          value={education.cgpa}
                        />
                        <InfoItem
                          label="Start Year"
                          value={education.start_year}
                        />
                        <InfoItem
                          label="End Year"
                          value={education.end_year}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </DetailSection>
          </div>

          {/* Skills */}
          <div className="mt-4">
            <DetailSection icon={Award} title="Skills & Interests">
              <div>
                <p className="mb-3 text-sm font-semibold text-gray-700">
                  Skills
                </p>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span
                        key={skill.id || index}
                        className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        {getText(skill) || "Skill"}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No skills available.
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="mb-3 text-sm font-semibold text-gray-700">
                  Interests
                </p>

                {interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest, index) => (
                      <span
                        key={interest.id || index}
                        className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700"
                      >
                        {getText(interest) || "Interest"}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No interests available.
                  </p>
                )}
              </div>
            </DetailSection>
          </div>

          {/* Portfolio */}
          <div className="mt-4">
            <DetailSection icon={FolderOpen} title="Portfolio">
              {portfolioItems.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No portfolio items available.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {portfolioItems.map((item, index) => {
                    const itemUrl =
                      item.url ||
                      item.link ||
                      item.project_url;

                    return (
                      <div
                        key={item.id || index}
                        className="rounded-lg border border-gray-200 p-4"
                      >
                        <h4 className="font-semibold text-gray-900">
                          {item.title ||
                            item.name ||
                            `Portfolio Item ${index + 1}`}
                        </h4>

                        {item.description && (
                          <p className="mt-2 text-sm leading-5 text-gray-600">
                            {item.description}
                          </p>
                        )}

                        {itemUrl && (
                          <a
                            href={itemUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
                          >
                            View Project
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </DetailSection>
          </div>

          {/* Social Profiles */}
          <div className="mt-4">
            <DetailSection icon={Globe} title="Social Profiles">
              {socialProfiles.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No social profiles available.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {socialProfiles.map((social, index) => {
                    const url =
                      social.url ||
                      social.profile_url ||
                      social.link;

                    return (
                      <div
                        key={social.id || index}
                        className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <LinkIcon
                            size={17}
                            className="shrink-0 text-blue-600"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-800">
                              {social.platform ||
                                social.name ||
                                "Social Profile"}
                            </p>
                            {url && (
                              <p className="truncate text-xs text-gray-500">
                                {url}
                              </p>
                            )}
                          </div>
                        </div>

                        {url && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open social profile"
                            className="rounded-lg p-2 text-blue-700 hover:bg-blue-100"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </DetailSection>
          </div>

          {/* Profile Media */}
          <div className="mt-4">
            <DetailSection icon={Video} title="Profile Media">
              {profileMedia.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No profile media available.
                </p>
              ) : (
                <div className="space-y-3">
                  {profileMedia.map((media, index) => {
                    const mediaUrl =
                      media.url ||
                      media.file ||
                      media.media_url;

                    return (
                      <div
                        key={media.id || index}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {media.title ||
                              media.media_type ||
                              "Profile Media"}
                          </p>
                          {media.description && (
                            <p className="mt-1 text-xs text-gray-500">
                              {media.description}
                            </p>
                          )}
                        </div>

                        {mediaUrl && (
                          <a
                            href={mediaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            View Media
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </DetailSection>
          </div>

          {/* Application Information */}
          <div className="mt-4">
            <DetailSection
              icon={BriefcaseBusiness}
              title="GIG & Application Information"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem
                  label="GIG Title"
                  value={student.gig_title}
                />
                <InfoItem
                  label="Application ID"
                  value={`#${student.id}`}
                />
                <InfoItem
                  label="Application Status"
                  value={getStatusLabel(student.status)}
                />
                <InfoItem
                  label="Applied On"
                  value={formatDate(student.applied_at)}
                />
              </div>

              {student.cover_letter && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Cover Letter
                  </p>
                  <p className="whitespace-pre-line text-sm leading-6 text-gray-700">
                    {student.cover_letter}
                  </p>
                </div>
              )}
            </DetailSection>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end border-t border-gray-200 bg-white px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SelectedStudents() {
  const [gigs, setGigs] = useState([]);
  const [selectedGig, setSelectedGig] = useState("ALL");
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchSelectedStudents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const gigResponse = await api.get("/brand/gigs/");
      const gigList = getList(gigResponse);

      setGigs(gigList);

      const results = await Promise.allSettled(
        gigList.map(async (gig) => {
          const response = await api.get(
            `/brand/gigs/${gig.id}/applications/`
          );

          return {
            gig,
            applications: getList(response),
          };
        })
      );

      const selected = [];

      results.forEach((result) => {
        if (result.status !== "fulfilled") return;

        const { gig, applications } = result.value;

        applications
          .filter((application) => application.status === "HIRED")
          .forEach((application) => {
            selected.push({
              ...application,
              gig_id: gig.id,
              gig_title:
                application.gig_title || gig.title || "Untitled GIG",
            });
          });
      });

      setStudents(selected);
    } catch (err) {
      console.error("Selected students error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load selected students. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSelectedStudents();
  }, [fetchSelectedStudents]);

  const filteredStudents = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesGig =
        selectedGig === "ALL" ||
        String(student.gig_id) === String(selectedGig);

      const profile = student.student_profile || {};

      const name = getStudentName(student).toLowerCase();
      const gigTitle = (student.gig_title || "").toLowerCase();

      const university = (
        profile.educations?.[0]?.university_name ||
        profile.educations?.[0]?.institution_name ||
        ""
      ).toLowerCase();

      const matchesSearch =
        !keyword ||
        name.includes(keyword) ||
        gigTitle.includes(keyword) ||
        university.includes(keyword);

      return matchesGig && matchesSearch;
    });
  }, [students, search, selectedGig]);

  const selectedGigCount = useMemo(() => {
    if (selectedGig === "ALL") return students.length;

    return students.filter(
      (student) => String(student.gig_id) === String(selectedGig)
    ).length;
  }, [students, selectedGig]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading selected students...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
            <GraduationCap size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Selected Students
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and view students hired for your campaigns.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchSelectedStudents(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Selected Students
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {students.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Users size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Active GIGs
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {gigs.filter((gig) =>
                  ["PUBLISHED", "IN_PROGRESS"].includes(gig.status)
                ).length}
              </h2>
            </div>

            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
              <BriefcaseBusiness size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Search Students
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student or GIG name..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Filter size={15} />
              Filter by GIG
            </label>

            <select
              value={selectedGig}
              onChange={(e) => setSelectedGig(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All GIGs</option>

              {gigs.map((gig) => (
                <option key={gig.id} value={String(gig.id)}>
                  {gig.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 border-t border-gray-100 pt-3 text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-gray-900">
            {filteredStudents.length}
          </span>{" "}
          of {selectedGigCount} selected students
        </div>
      </div>

      {/* Student Cards */}
      {filteredStudents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <GraduationCap size={30} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No Selected Students Found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            {students.length === 0
              ? "Students will appear here after the Admin completes the hiring process for your GIGs."
              : "Try changing your search keyword or GIG filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredStudents.map((student) => {
            const profile = student.student_profile || {};
            const name = getStudentName(student);

            const education = profile.educations?.[0];

            const university =
              education?.university_name ||
              education?.institution_name ||
              "University not provided";

            const photo = profile.profile_photo;

            return (
              <div
                key={`${student.id}-${student.gig_id}`}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="border-b border-gray-100 bg-gray-50 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Selected for GIG
                      </p>

                      <h3 className="mt-1 truncate font-bold text-gray-900">
                        {student.gig_title}
                      </h3>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      <CheckCircle2 size={14} />
                      Hired
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {photo ? (
                      <img
                        src={photo}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-full border border-gray-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                        {getInitials(name) || "S"}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-gray-900">
                        {name}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                        <GraduationCap size={15} />
                        <span className="truncate">{university}</span>
                      </p>

                      {profile.city && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                          <MapPin size={14} />
                          {profile.city}
                        </p>
                      )}
                    </div>
                  </div>

                  {profile.bio && (
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-600">
                      {profile.bio}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Application ID</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        #{student.id}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Applied On</p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-gray-900">
                        <CalendarDays size={14} />
                        {formatDate(student.applied_at)}
                      </p>
                    </div>
                  </div>

                  {Array.isArray(profile.skills) &&
                    profile.skills.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Skills
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {profile.skills.slice(0, 5).map((skill, index) => (
                            <span
                              key={skill.id || index}
                              className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                            >
                              {getText(skill) || "Skill"}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-xs text-gray-500">
                      Hiring completed by Admin
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedStudent(student)}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                    >
                      <Eye size={15} />
                      View Student
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Profile Modal */}
      {selectedStudent && (
        <StudentProfileModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
