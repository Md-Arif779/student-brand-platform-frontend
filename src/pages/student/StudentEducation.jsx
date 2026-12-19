
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  School,
  Building2,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import api from "../../api/axios";
import { API_ENDPOINTS } from "../../api/endpoints";

const EDUCATION_TYPES = [
  { value: "SCHOOL", label: "School" },
  { value: "COLLEGE", label: "College" },
  { value: "UNIVERSITY", label: "University" },
];

const INITIAL_FORM = {
  education_type: "UNIVERSITY",
  institution_name: "",
  university: "",
  department: "",
  degree: "",
  start_year: "",
  end_year: "",
  is_current: false,
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong. Please try again.";
  }

  if (typeof data === "string") return data;

  return Object.entries(data)
    .map(([key, value]) => {
      const message = Array.isArray(value)
        ? value.join(" ")
        : typeof value === "string"
          ? value
          : JSON.stringify(value);

      return `${key}: ${message}`;
    })
    .join("\n");
};

const getEducationIcon = (type) => {
  if (type === "UNIVERSITY") return Building2;
  if (type === "COLLEGE") return GraduationCap;
  return School;
};

const getEducationLabel = (type) =>
  EDUCATION_TYPES.find((item) => item.value === type)?.label || type;

// ==========================================
// EDUCATION FORM
// ==========================================

function EducationForm({
  form,
  setForm,
  universities,
  departments,
  loadingDepartments,
  saving,
  editing,
  onClose,
  onSubmit,
  onUniversityChange,
  departmentError,
}) {
  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    if (name === "education_type") {
      setForm((previous) => ({
        ...previous,
        education_type: value,
        institution_name: "",
        university: "",
        department: "",
        degree: "",
        is_current: false,
        end_year: "",
      }));
      return;
    }

    if (name === "university") {
      setForm((previous) => ({
        ...previous,
        university: value,
        department: "",
      }));

      onUniversityChange(value);
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "is_current" && checked ? { end_year: "" } : {}),
    }));
  };

  const isUniversity = form.education_type === "UNIVERSITY";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-950/50 px-4 py-6 sm:items-center">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {editing ? "Edit Education" : "Add Education"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Add your academic background and qualifications.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-6">

          {/* Education Type */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Education Type <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-3 gap-3">
              {EDUCATION_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() =>
                    handleChange({
                      target: {
                        name: "education_type",
                        value: type.value,
                      },
                    })
                  }
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    form.education_type === type.value
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-600 hover:border-gray-400"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* University / Department */}
          {isUniversity ? (
            <>
              <div>
                <label
                  htmlFor="university"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  University <span className="text-red-500">*</span>
                </label>

                <select
                  id="university"
                  name="university"
                  value={form.university}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select university</option>

                  {universities.map((university) => (
                    <option key={university.id} value={university.id}>
                      {university.name}
                    </option>
                  ))}
                </select>

                {universities.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No active universities found.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="department"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Department <span className="text-red-500">*</span>
                </label>

                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  disabled={!form.university || loadingDepartments}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >
                  <option value="">
                    {!form.university
                      ? "Select university first"
                      : loadingDepartments
                        ? "Loading departments..."
                        : departments.length === 0
                          ? "No departments available"
                          : "Select department"}
                  </option>

                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>

                {departmentError && (
                  <p className="mt-2 whitespace-pre-line text-xs text-red-600">
                    {departmentError}
                  </p>
                )}

                {form.university &&
                  !loadingDepartments &&
                  !departmentError &&
                  departments.length === 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      No departments found for this university.
                    </p>
                  )}
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="institution_name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Institution Name <span className="text-red-500">*</span>
              </label>

              <input
                id="institution_name"
                name="institution_name"
                value={form.institution_name}
                onChange={handleChange}
                placeholder={
                  form.education_type === "SCHOOL"
                    ? "Enter school name"
                    : "Enter college name"
                }
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          {/* Degree */}
          <div>
            <label
              htmlFor="degree"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Degree / Qualification
            </label>

            <input
              id="degree"
              name="degree"
              value={form.degree}
              onChange={handleChange}
              placeholder="e.g. B.Sc. in Computer Science and Engineering"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Years */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="start_year"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Start Year <span className="text-red-500">*</span>
              </label>

              <input
                id="start_year"
                name="start_year"
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                value={form.start_year}
                onChange={handleChange}
                placeholder="e.g. 2022"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {!form.is_current && (
              <div>
                <label
                  htmlFor="end_year"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  End Year
                </label>

                <input
                  id="end_year"
                  name="end_year"
                  type="number"
                  min={form.start_year || 1950}
                  max={new Date().getFullYear() + 10}
                  value={form.end_year}
                  onChange={handleChange}
                  placeholder="e.g. 2026"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}
          </div>

          {/* Currently Studying */}
          {isUniversity && (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
              <input
                type="checkbox"
                name="is_current"
                checked={form.is_current}
                onChange={handleChange}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />

              <span>
                <span className="block text-sm font-semibold text-gray-800">
                  I am currently studying here
                </span>

                <span className="mt-1 block text-xs text-gray-500">
                  Select this if this is your ongoing education.
                </span>
              </span>
            </label>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loadingDepartments}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : editing ? (
                "Update Education"
              ) : (
                "Save Education"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// MAIN STUDENT EDUCATION PAGE
// ==========================================

export default function StudentEducation() {
  const [educations, setEducations] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [pageLoading, setPageLoading] = useState(true);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [departmentError, setDepartmentError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  // ==========================================
  // FETCH EDUCATION RECORDS
  // ==========================================

  const fetchEducations = async () => {
    try {
      setError("");

      const response = await api.get(API_ENDPOINTS.STUDENT.EDUCATION);

      const records = Array.isArray(response.data)
        ? response.data
        : response.data?.data || response.data?.results || [];

      setEducations(records);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPageLoading(false);
    }
  };

  // ==========================================
  // FETCH UNIVERSITIES
  // ==========================================

  const fetchUniversities = async () => {
    try {
      const response = await api.get(API_ENDPOINTS.STUDENT.UNIVERSITIES);

      const records = Array.isArray(response.data)
        ? response.data
        : response.data?.data || response.data?.results || [];

      setUniversities(records);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // ==========================================
  // FETCH DEPARTMENTS
  // ==========================================

  const fetchDepartments = async (universityId) => {
    setDepartmentError("");
    setDepartments([]);

    if (!universityId) {
      setLoadingDepartments(false);
      return;
    }

    try {
      setLoadingDepartments(true);

      const response = await api.get(
        API_ENDPOINTS.STUDENT.DEPARTMENTS(universityId)
      );

      const records = Array.isArray(response.data)
        ? response.data
        : response.data?.data || response.data?.results || [];

      setDepartments(records);

      if (records.length === 0) {
        setDepartmentError(
          "No departments are configured for this university yet."
        );
      }
    } catch (err) {
      setDepartments([]);
      setDepartmentError(getErrorMessage(err));
    } finally {
      setLoadingDepartments(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    fetchEducations();
    fetchUniversities();
  }, []);

  // ==========================================
  // CREATE FORM
  // ==========================================

  const openCreateForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setDepartments([]);
    setDepartmentError("");
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ==========================================
  // EDIT FORM
  // ==========================================

  const openEditForm = async (education) => {
    setEditingId(education.id);
    setError("");
    setSuccess("");
    setDepartmentError("");

    const universityId = education.university
      ? String(education.university)
      : "";

    setForm({
      education_type: education.education_type || "UNIVERSITY",
      institution_name: education.institution_name || "",
      university: universityId,
      department: education.department
        ? String(education.department)
        : "",
      degree: education.degree || "",
      start_year: education.start_year || "",
      end_year: education.end_year || "",
      is_current: Boolean(education.is_current),
    });

    setShowForm(true);

    if (universityId) {
      await fetchDepartments(universityId);
    } else {
      setDepartments([]);
    }
  };

  // ==========================================
  // CLOSE FORM
  // ==========================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
    setDepartments([]);
    setDepartmentError("");
  };

  // ==========================================
  // SUBMIT EDUCATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.start_year) {
      setError("Please enter your start year.");
      return;
    }

    if (
      form.end_year &&
      Number(form.end_year) < Number(form.start_year)
    ) {
      setError("End year cannot be earlier than start year.");
      return;
    }

    if (
      form.education_type === "UNIVERSITY" &&
      (!form.university || !form.department)
    ) {
      setError("Please select your university and department.");
      return;
    }

    if (
      form.education_type !== "UNIVERSITY" &&
      !form.institution_name.trim()
    ) {
      setError("Please enter your institution name.");
      return;
    }

    const isUniversity = form.education_type === "UNIVERSITY";

    const payload = {
      education_type: form.education_type,
      institution_name: isUniversity
        ? ""
        : form.institution_name.trim(),
      university: isUniversity ? Number(form.university) : null,
      department: isUniversity ? Number(form.department) : null,
      degree: form.degree.trim(),
      start_year: Number(form.start_year),
      end_year: isUniversity
        ? form.is_current
          ? null
          : form.end_year
            ? Number(form.end_year)
            : null
        : form.end_year
          ? Number(form.end_year)
          : null,
      is_current: isUniversity ? form.is_current : false,
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          API_ENDPOINTS.STUDENT.EDUCATION + `${editingId}/`,
          payload
        );

        setSuccess("Education information updated successfully.");
      } else {
        await api.post(API_ENDPOINTS.STUDENT.EDUCATION, payload);

        setSuccess("Education information added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(INITIAL_FORM);
      setDepartments([]);

      await fetchEducations();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE EDUCATION
  // ==========================================

  const handleDelete = async (education) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${
        education.degree || getEducationLabel(education.education_type)
      }" education record?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setDeletingId(education.id);

      await api.delete(
        API_ENDPOINTS.STUDENT.EDUCATION + `${education.id}/`
      );

      setEducations((previous) =>
        previous.filter((item) => item.id !== education.id)
      );

      setSuccess("Education record deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const currentEducation = educations.filter((item) => item.is_current);

  // ==========================================
  // LOADING
  // ==========================================

  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="animate-spin" size={22} />
          <span className="text-sm font-medium">
            Loading education information...
          </span>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <GraduationCap size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Education
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage your academic background and qualifications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchEducations}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Education
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 whitespace-pre-line rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Education Records</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {educations.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Currently Studying</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {currentEducation.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {educations.filter((item) => !item.is_current).length}
          </p>
        </div>
      </div>

      {/* Education Records */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Academic History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your saved education information.
            </p>
          </div>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
            {educations.length} Records
          </span>
        </div>

        {educations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <GraduationCap size={32} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              No education information yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Add your school, college, or university information to build
              your academic profile.
            </p>

            <button
              type="button"
              onClick={openCreateForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Your First Education
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {educations.map((education) => {
              const Icon = getEducationIcon(education.education_type);

              const institution =
                education.education_type === "UNIVERSITY"
                  ? education.university_name || "University"
                  : education.institution_name || "Institution";

              return (
                <div
                  key={education.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Icon size={24} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {education.degree ||
                              getEducationLabel(education.education_type)}
                          </h3>

                          {education.is_current && (
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              Currently Studying
                            </span>
                          )}
                        </div>

                        <p className="mt-1 font-medium text-gray-700">
                          {institution}
                        </p>

                        {education.department_name && (
                          <p className="mt-1 text-sm text-gray-500">
                            {education.department_name}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                          <CalendarDays size={16} />

                          <span>
                            {education.start_year || "N/A"} –{" "}
                            {education.is_current
                              ? "Present"
                              : education.end_year || "Not specified"}
                          </span>
                        </div>

                        <span className="mt-3 inline-flex rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          {getEducationLabel(education.education_type)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:items-start">
                      <button
                        type="button"
                        onClick={() => openEditForm(education)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:flex-none"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(education)}
                        disabled={deletingId === education.id}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        aria-label="Delete education"
                      >
                        {deletingId === education.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <EducationForm
          form={form}
          setForm={setForm}
          universities={universities}
          departments={departments}
          loadingDepartments={loadingDepartments}
          saving={saving}
          editing={Boolean(editingId)}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onUniversityChange={fetchDepartments}
          departmentError={departmentError}
        />
      )}
    </div>
  );
}
