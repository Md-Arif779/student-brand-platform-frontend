
import { useEffect, useState } from "react";
import api from "../../api/axios";
import { API_ENDPOINTS } from "../../api/endpoints";

const INITIAL_FORM = {
  university: "",
  department: "",
  university_student_id: "",
  graduation_year: "",
  method: "STUDENT_ID",
  university_email: "",
  document: null,
};

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    description: "Your request has been submitted and is waiting for admin review.",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    className: "border-blue-200 bg-blue-50 text-blue-800",
    description: "Your verification request is currently being reviewed.",
  },
  APPROVED: {
    label: "Approved",
    className: "border-green-200 bg-green-50 text-green-800",
    description: "Your student verification has been approved.",
  },
  REJECTED: {
    label: "Rejected",
    className: "border-red-200 bg-red-50 text-red-800",
    description: "Please review the admin feedback and resubmit your information.",
  },
  RESUBMIT_REQUIRED: {
    label: "Resubmission Required",
    className: "border-orange-200 bg-orange-50 text-orange-800",
    description: "The admin has requested updated information or documents.",
  },
  NOT_SUBMITTED: {
    label: "Not Submitted",
    className: "border-gray-200 bg-gray-50 text-gray-700",
    description: "Submit your university information to verify your student status.",
  },
};

const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? null;
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString();
};

const Detail = ({ label, value }) => (
  <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
      {label}
    </p>
    <p className="mt-1 break-words text-sm font-semibold text-gray-900">
      {value || "—"}
    </p>
  </div>
);

export default function StudentVerification() {
  const [universities, setUniversities] = useState([]);
  const [verification, setVerification] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoadingPage(true);
      setError("");

      try {
        const [universityResponse, verificationResponse] =
          await Promise.all([
            api.get(API_ENDPOINTS.STUDENT.UNIVERSITIES),
            api.get(API_ENDPOINTS.STUDENT.VERIFICATION),
          ]);

        if (!mounted) return;

        const universityData = getResponseData(universityResponse);
        const verificationData = getResponseData(verificationResponse);

        setUniversities(
          Array.isArray(universityData) ? universityData : []
        );

        const existing = verificationData || null;

        setVerification(existing);

        if (existing) {
          setForm({
            university: existing.university || "",
            department: existing.department || "",
            university_student_id:
              existing.university_student_id || "",
            graduation_year: existing.graduation_year || "",
            method: existing.method || "STUDENT_ID",
            university_email: existing.university_email || "",
            document: null,
          });
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Could not load verification information. Please refresh."
          );
        }
      } finally {
        if (mounted) {
          setLoadingPage(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  const status = verification?.status || "NOT_SUBMITTED";
  const statusConfig =
    STATUS_CONFIG[status] || STATUS_CONFIG.NOT_SUBMITTED;

  const isApproved = status === "APPROVED";

  const canSubmit =
    !verification ||
    ["REJECTED", "RESUBMIT_REQUIRED"].includes(status);

  const isWaiting =
    ["PENDING", "UNDER_REVIEW"].includes(status);

  const handleChange = (event) => {
    const { name, value, files } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: files ? files[0] || null : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!canSubmit) return;

    if (!form.university) {
      setError("Please select your university.");
      return;
    }

    if (!form.department.trim()) {
      setError("Please enter your department.");
      return;
    }

    if (!form.university_student_id.trim()) {
      setError("Please enter your university student ID.");
      return;
    }

    if (!form.graduation_year) {
      setError("Please enter your graduation year.");
      return;
    }

    if (
      form.method === "UNIVERSITY_EMAIL" &&
      !form.university_email.trim()
    ) {
      setError("Please enter your university email.");
      return;
    }

    const needsDocument = [
      "STUDENT_ID",
      "ENROLLMENT_DOCUMENT",
    ].includes(form.method);

    if (
      needsDocument &&
      !form.document &&
      !verification?.document
    ) {
      setError("Please upload your student ID or enrollment document.");
      return;
    }

    if (form.document) {
      if (form.document.size > 5 * 1024 * 1024) {
        setError("The document must not exceed 5 MB.");
        return;
      }

      const extension = form.document.name
        .split(".")
        .pop()
        .toLowerCase();

      if (!["pdf", "jpg", "jpeg", "png"].includes(extension)) {
        setError("Only PDF, JPG, JPEG, and PNG files are allowed.");
        return;
      }
    }

    const formData = new FormData();

    formData.append("university", form.university);
    formData.append("department", form.department.trim());
    formData.append(
      "university_student_id",
      form.university_student_id.trim()
    );
    formData.append("graduation_year", form.graduation_year);
    formData.append("method", form.method);
    formData.append(
      "university_email",
      form.method === "UNIVERSITY_EMAIL"
        ? form.university_email.trim()
        : ""
    );

    if (form.document) {
      formData.append("document", form.document);
    }

    try {
      setLoading(true);

      const response = await api.post(
        API_ENDPOINTS.STUDENT.VERIFICATION,
        formData
      );

      const updated = getResponseData(response);

      setVerification(updated);

      if (updated) {
        setForm({
          university: updated.university || "",
          department: updated.department || "",
          university_student_id:
            updated.university_student_id || "",
          graduation_year: updated.graduation_year || "",
          method: updated.method || "STUDENT_ID",
          university_email: updated.university_email || "",
          document: null,
        });
      }

      setMessage(
        response.data.message ||
          "Verification request submitted successfully."
      );
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const details = Object.entries(data)
          .map(([key, value]) => {
            const detail = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
                ? value
                : JSON.stringify(value);

            return `${key}: ${detail}`;
          })
          .join("\n");

        setError(details || "Verification submission failed.");
      } else {
        setError(
          err.message || "Could not connect to the server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-sm text-gray-500">
            Loading verification information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Header */}
      <div>
        <p className="text-sm font-semibold text-blue-600">
          STUDENT ACCOUNT
        </p>

        <h1 className="mt-1 text-2xl font-bold text-gray-900">
          University Verification
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          Verify your university student status to access
          student-only opportunities.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success */}
      {message && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {message}
        </div>
      )}

      {/* Status Card */}
      <div
        className={`rounded-xl border p-6 ${statusConfig.className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium opacity-80">
              Verification Status
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              {statusConfig.label}
            </h2>
          </div>

          <span className="rounded-full border border-current px-3 py-1 text-xs font-bold">
            {status.replaceAll("_", " ")}
          </span>
        </div>

        <p className="mt-3 text-sm">
          {statusConfig.description}
        </p>

        {verification?.submitted_at && (
          <p className="mt-3 text-xs opacity-75">
            Submitted: {formatDate(verification.submitted_at)}
          </p>
        )}

        {verification?.reviewed_at && (
          <p className="mt-1 text-xs opacity-75">
            Last reviewed: {formatDate(verification.reviewed_at)}
          </p>
        )}
      </div>

      {/* Existing Verification Information */}
      {verification && (
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Submitted Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your university verification details.
              </p>
            </div>

            {isApproved && (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                Verified Student
              </span>
            )}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Detail
              label="University"
              value={verification.university_name}
            />

            <Detail
              label="Department"
              value={verification.department}
            />

            <Detail
              label="University Student ID"
              value={verification.university_student_id}
            />

            <Detail
              label="Graduation Year"
              value={verification.graduation_year}
            />

            <Detail
              label="Verification Method"
              value={verification.method?.replaceAll("_", " ")}
            />

            <Detail
              label="University Email"
              value={verification.university_email}
            />
          </div>

          {verification.document && (
            <div className="mt-4 rounded-lg border border-gray-200 p-4">
              <p className="text-xs font-medium uppercase text-gray-500">
                Uploaded Document
              </p>

              <a
                href={
                  verification.document.startsWith("http")
                    ? verification.document
                    : `http://127.0.0.1:8000${verification.document}`
                }
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex text-sm font-semibold text-blue-600 hover:underline"
              >
                View Uploaded Document
              </a>
            </div>
          )}

          {verification.rejection_reason && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4">
              <h3 className="font-semibold text-red-800">
                Admin Feedback
              </h3>

              <p className="mt-2 whitespace-pre-line text-sm text-red-700">
                {verification.rejection_reason}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Waiting State */}
      {isWaiting && (
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h3 className="font-semibold text-blue-900">
            Your request is being processed
          </h3>

          <p className="mt-2 text-sm text-blue-800">
            You can view your submitted information above.
            You cannot submit another request while this one
            is pending or under review.
          </p>
        </section>
      )}

      {/* Approved State */}
      {isApproved && (
        <section className="rounded-xl border border-green-200 bg-green-50 p-5">
          <h3 className="font-semibold text-green-900">
            Verification Complete
          </h3>

          <p className="mt-2 text-sm text-green-800">
            Your university verification is approved. Your
            account can now access features that require
            verified student status, subject to platform rules.
          </p>
        </section>
      )}

      {/* Form */}
      {canSubmit && (
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              {verification
                ? "Update Verification Information"
                : "Submit Verification"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Provide accurate information matching your
              university records.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* University */}
            <div>
              <label
                htmlFor="university"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                University *
              </label>

              <select
                id="university"
                name="university"
                value={form.university}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select your university</option>

                {universities.map((university) => (
                  <option key={university.id} value={university.id}>
                    {university.name}
                  </option>
                ))}
              </select>

              {universities.length === 0 && (
                <p className="mt-2 text-sm text-amber-700">
                  No active universities found. Please contact
                  the administrator.
                </p>
              )}
            </div>

            {/* Department */}
            <div>
              <label
                htmlFor="department"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Department *
              </label>

              <input
                id="department"
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science and Engineering"
                required
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Student ID */}
            <div>
              <label
                htmlFor="university_student_id"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                University Student ID *
              </label>

              <input
                id="university_student_id"
                name="university_student_id"
                value={form.university_student_id}
                onChange={handleChange}
                placeholder="Enter your student ID"
                required
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Graduation Year */}
            <div>
              <label
                htmlFor="graduation_year"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Graduation Year *
              </label>

              <input
                id="graduation_year"
                name="graduation_year"
                type="number"
                min="2000"
                max="2100"
                value={form.graduation_year}
                onChange={handleChange}
                placeholder="e.g. 2027"
                required
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Method */}
            <div>
              <label
                htmlFor="method"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Verification Method *
              </label>

              <select
                id="method"
                name="method"
                value={form.method}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="STUDENT_ID">
                  Student ID Card
                </option>

                <option value="UNIVERSITY_EMAIL">
                  University Email
                </option>

                <option value="ENROLLMENT_DOCUMENT">
                  Enrollment Document
                </option>
              </select>
            </div>

            {/* University Email */}
            {form.method === "UNIVERSITY_EMAIL" && (
              <div>
                <label
                  htmlFor="university_email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  University Email *
                </label>

                <input
                  id="university_email"
                  name="university_email"
                  type="email"
                  value={form.university_email}
                  onChange={handleChange}
                  placeholder="yourname@university.edu"
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <p className="mt-2 text-xs text-gray-500">
                  The submitted email will be reviewed. Email
                  ownership verification is not performed by
                  this form itself.
                </p>
              </div>
            )}

            {/* Document */}
            {["STUDENT_ID", "ENROLLMENT_DOCUMENT"].includes(
              form.method
            ) && (
              <div>
                <label
                  htmlFor="document"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  {form.method === "STUDENT_ID"
                    ? "Student ID Card"
                    : "Enrollment Document"}
                  {" "}*
                </label>

                <div className="rounded-lg border-2 border-dashed border-gray-300 p-5">
                  <input
                    id="document"
                    name="document"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleChange}
                    required={!verification?.document}
                    disabled={loading}
                    className="w-full text-sm"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    PDF, JPG, JPEG or PNG. Maximum size 5 MB.
                  </p>

                  {form.document && (
                    <p className="mt-2 text-sm font-medium text-blue-700">
                      Selected: {form.document.name}
                    </p>
                  )}

                  {!form.document && verification?.document && (
                    <p className="mt-2 text-sm text-gray-600">
                      Your previous document is available.
                      Upload a new file only if you want to replace it.
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || universities.length === 0}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Submitting..."
                : verification
                  ? "Resubmit Verification"
                  : "Submit Verification"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
