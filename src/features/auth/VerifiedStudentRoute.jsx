
import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../../api/axios";

function VerifiedStudentRoute({ children }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVerification = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/student/verification/");

      const verification = response.data?.data || null;

      setStatus(verification?.status || "NOT_SUBMITTED");
    } catch (err) {
      console.error("Verification status fetch failed:", err);
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to check your university verification status."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVerification();
  }, [fetchVerification]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Checking university verification...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Verification Check Failed
          </h2>

          <p className="mt-3 text-sm text-slate-600">
            {error}
          </p>

          <button
            onClick={fetchVerification}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (status === "APPROVED") {
    return children;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-8 w-8"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900">
          Feature Locked
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your university verification must be approved before
          you can access this feature.
        </p>

        <div className="mt-5 rounded-xl bg-amber-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Verification Status
          </p>
          <p className="mt-1 text-sm font-bold text-amber-800">
            {status.replaceAll("_", " ")}
          </p>
        </div>

        <NavigateNotice />

        <button
          onClick={() => {
            window.location.href = "/student/verification";
          }}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Go to University Verification
        </button>
      </div>
    </div>
  );
}

function NavigateNotice() {
  return (
    <p className="mt-4 text-xs text-slate-500">
      Complete your verification process and wait for admin approval.
    </p>
  );
}

export default VerifiedStudentRoute;
