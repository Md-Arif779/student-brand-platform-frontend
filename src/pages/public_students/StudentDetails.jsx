
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  GraduationCap,
  MapPin,
  Star,
  UserRound,
  BriefcaseBusiness,
  ExternalLink,
  Globe,
  CalendarDays,
  Code2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import api from "../../api/axios";

// ==========================================
// IMAGE URL HELPER
// ==========================================

const getImageUrl = (path) => {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const baseURL =
    api.defaults.baseURL || "http://127.0.0.1:8000/api/v1";

  try {
    return new URL(path, baseURL).href;
  } catch {
    return null;
  }
};

// ==========================================
// SOCIAL PROFILE HELPERS
// ==========================================

const formatPlatform = (platform = "") => {
  return platform.toLowerCase().replace(/[\s_-]/g, "");
};

const getSocialIcon = (platform) => {
  const value = formatPlatform(platform);

  if (value.includes("github")) return Code2;
  if (value.includes("linkedin")) return BriefcaseBusiness;

  return Globe;
};

// ==========================================
// STUDENT DETAILS COMPONENT
// ==========================================

function StudentDetails() {
  const { studentId } = useParams();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH STUDENT DETAILS
  // ==========================================

  const fetchStudent = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/student/public/${studentId}/`
      );

      setStudent(response.data);
    } catch (err) {
      console.error("Student details API error:", err);
      console.error("API response:", err.response?.data);

      setError(
        err.response?.data?.detail ||
          "Unable to load this student profile."
      );
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9F6] px-4 py-24">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="h-48 rounded-3xl bg-gray-200" />
          <div className="mt-8 h-8 w-64 rounded bg-gray-200" />
          <div className="mt-4 h-4 w-96 max-w-full rounded bg-gray-100" />
          <div className="mt-10 h-40 rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error || !student) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9F6] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#101C2C]">
            Profile unavailable
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error || "We could not find this student profile."}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={fetchStudent}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#101C2C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#263B55]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              to="/students"
              className="text-sm font-semibold text-gray-600 hover:text-[#101C2C]"
            >
              Back to Students
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // STUDENT DATA
  // ==========================================

  const profileImage = getImageUrl(student.profile_photo);

  const verification = student.verification || {};

  const educationList = student.educations || [];
  const portfolioList = student.portfolio_items || [];
  const socialList = student.social_profiles || [];

  const skills = Array.isArray(student.skills)
    ? student.skills
    : [];

  const graduationYear = verification.graduation_year;

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#F8F9F6] pb-20">

      {/* TOP NAVIGATION */}

      <div className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">

          <Link
            to="/students"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#101C2C]"
          >
            <ArrowLeft size={18} />
            Back to Students
          </Link>

          <span className="rounded-full bg-[#C6F36B]/30 px-4 py-2 text-xs font-bold text-[#45651D]">
            ReachKet Student Community
          </span>

        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">

        {/* ======================================
            PROFILE HEADER
        ====================================== */}

        <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

          {/* Cover */}

          <div className="h-36 bg-gradient-to-r from-[#101C2C] via-[#263B55] to-[#415B40] sm:h-48" />

          <div className="px-6 pb-8 sm:px-10">

            <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end">

              {/* Profile Photo */}

              <div className="h-32 w-32 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-gray-100 shadow-md sm:h-40 sm:w-40">

                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={student.full_name || "Student"}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-400">
                    <UserRound size={58} />
                  </div>
                )}

              </div>

              {/* Student Information */}

              <div className="min-w-0 flex-1 pb-1">

                <div className="flex flex-wrap items-center gap-2">

                  <h1 className="text-2xl font-bold text-[#101C2C] sm:text-3xl">
                    {student.full_name || "Student"}
                  </h1>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C6F36B]/30 px-3 py-1 text-xs font-bold text-[#45651D]">
                    <CheckCircle2 size={14} />
                    Verified
                  </span>

                </div>

                <div className="mt-3 flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:flex-wrap sm:gap-5">

                  {verification.university_name && (
                    <div className="flex items-center gap-2">
                      <GraduationCap
                        size={17}
                        className="text-[#789C36]"
                      />
                      {verification.university_name}
                    </div>
                  )}

                  {verification.department && (
                    <div className="flex items-center gap-2">
                      <BriefcaseBusiness
                        size={16}
                        className="text-[#789C36]"
                      />
                      {verification.department}
                    </div>
                  )}

                  {student.location && (
                    <div className="flex items-center gap-2">
                      <MapPin
                        size={16}
                        className="text-[#789C36]"
                      />
                      {student.location}
                    </div>
                  )}

                </div>

              </div>

              {/* Rating */}

              <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3">
                <Star
                  size={19}
                  className="fill-amber-400 text-amber-400"
                />

                <span className="text-sm font-semibold text-gray-600">
                  No ratings yet
                </span>
              </div>

            </div>

          </div>
        </section>

        {/* ======================================
            MAIN CONTENT
        ====================================== */}

        <div className="mt-8 grid gap-8 lg:grid-cols-3">

          {/* LEFT COLUMN */}

          <div className="space-y-8 lg:col-span-2">

            {/* ABOUT */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <UserRound size={21} />
                </div>

                <h2 className="text-xl font-bold text-[#101C2C]">
                  About
                </h2>

              </div>

              <p className="whitespace-pre-line text-sm leading-8 text-gray-600">
                {student.bio ||
                  "This student has not added an introduction yet."}
              </p>

            </section>

            {/* EDUCATION */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">

              <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <GraduationCap size={22} />
                </div>

                <h2 className="text-xl font-bold text-[#101C2C]">
                  Education
                </h2>

              </div>

              {educationList.length > 0 ? (

                <div className="space-y-6">

                  {educationList.map((education, index) => (

                    <div
                      key={education.id || index}
                      className="relative border-l-2 border-[#C6F36B] pl-6"
                    >

                      <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-[#9BCB45]" />

                      <h3 className="font-bold text-[#101C2C]">
                        {education.degree ||
                          education.education_type ||
                          "Education"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600">
                        {education.institution_name ||
                          education.university_name ||
                          ""}
                      </p>

                      {education.department && (
                        <p className="mt-1 text-sm text-gray-500">
                          {education.department}
                        </p>
                      )}

                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                        <CalendarDays size={14} />

                        {education.start_year || ""}
                        {education.start_year ? " - " : ""}

                        {education.is_current
                          ? "Present"
                          : education.end_year || ""}
                      </div>

                    </div>

                  ))}

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No education information added yet.
                </p>

              )}

            </section>

            {/* PORTFOLIO */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">

              <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <BriefcaseBusiness size={21} />
                </div>

                <h2 className="text-xl font-bold text-[#101C2C]">
                  Portfolio & Projects
                </h2>

              </div>

              {portfolioList.length > 0 ? (

                <div className="grid gap-5 sm:grid-cols-2">

                  {portfolioList.map((project, index) => {

                    const thumbnail = getImageUrl(project.thumbnail);

                    const technologies = Array.isArray(
                      project.technologies
                    )
                      ? project.technologies
                      : [];

                    return (

                      <article
                        key={project.id || index}
                        className="overflow-hidden rounded-xl border border-gray-100 transition hover:shadow-md"
                      >

                        {thumbnail ? (

                          <img
                            src={thumbnail}
                            alt={project.title || "Project"}
                            className="h-44 w-full object-cover"
                          />

                        ) : (

                          <div className="flex h-44 items-center justify-center bg-gray-50 text-gray-300">
                            <BriefcaseBusiness size={42} />
                          </div>

                        )}

                        <div className="p-5">

                          <h3 className="font-bold text-[#101C2C]">
                            {project.title || "Untitled Project"}
                          </h3>

                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                            {project.description ||
                              "No project description provided."}
                          </p>

                          {technologies.length > 0 && (

                            <div className="mt-4 flex flex-wrap gap-2">

                              {technologies.map((technology, techIndex) => (

                                <span
                                  key={techIndex}
                                  className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                >
                                  {technology}
                                </span>

                              ))}

                            </div>

                          )}

                          {project.project_url && (

                            <a
                              href={project.project_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#567C20] hover:underline"
                            >
                              View Project
                              <ExternalLink size={15} />
                            </a>

                          )}

                        </div>

                      </article>

                    );

                  })}

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No public portfolio projects available.
                </p>

              )}

            </section>

          </div>

          {/* RIGHT COLUMN */}

          <aside className="space-y-8">

            {/* SKILLS */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <Code2 size={21} />
                </div>

                <h2 className="text-lg font-bold text-[#101C2C]">
                  Skills
                </h2>

              </div>

              {skills.length > 0 ? (

                <div className="flex flex-wrap gap-2">

                  {skills.map((skill, index) => {

                    const skillName =
                      typeof skill === "string"
                        ? skill
                        : skill.name || skill.title;

                    return skillName ? (

                      <span
                        key={skill.id || index}
                        className="rounded-lg border border-[#DCE9C8] bg-[#F5F9EF] px-3 py-2 text-xs font-medium text-[#45651D]"
                      >
                        {skillName}
                      </span>

                    ) : null;

                  })}

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No skills added yet.
                </p>

              )}

            </section>

            {/* GRADUATION */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6">

              <div className="mb-4 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <CalendarDays size={21} />
                </div>

                <h2 className="text-lg font-bold text-[#101C2C]">
                  Graduation
                </h2>

              </div>

              <p className="text-sm text-gray-500">
                Expected Graduation Year
              </p>

              <p className="mt-2 text-2xl font-bold text-[#101C2C]">
                {graduationYear || "Not specified"}
              </p>

            </section>

            {/* SOCIAL PROFILES */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-xl bg-[#C6F36B]/30 p-3 text-[#45651D]">
                  <Globe size={21} />
                </div>

                <h2 className="text-lg font-bold text-[#101C2C]">
                  Connect
                </h2>

              </div>

              {socialList.length > 0 ? (

                <div className="space-y-3">

                  {socialList.map((social, index) => {

                    const Icon = getSocialIcon(social.platform);

                    return (

                      <a
                        key={social.id || index}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-gray-100 p-3 transition hover:border-[#C6F36B] hover:bg-[#F8FAF4]"
                      >

                        <span className="flex items-center gap-3 text-sm font-medium text-gray-700">

                          <Icon size={19} />

                          {social.platform || "Website"}

                        </span>

                        <ExternalLink
                          size={15}
                          className="text-gray-400"
                        />

                      </a>

                    );

                  })}

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No social profiles added yet.
                </p>

              )}

            </section>

          </aside>

        </div>

        {/* BOTTOM BACK BUTTON */}

        <div className="mt-10 text-center">

          <Link
            to="/students"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-[#101C2C] transition hover:border-[#C6F36B] hover:bg-[#F5F9EF]"
          >
            <ArrowLeft size={17} />
            Back to Student Directory
          </Link>

        </div>

      </div>

    </main>
  );
}

export default StudentDetails;
