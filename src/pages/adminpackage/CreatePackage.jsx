
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  ArrowLeft,
  Save,
  CheckCircle,
  Info,
} from "lucide-react";
import api from "../../api/axios";

const initialForm = {
  name: "",
  description: "",
  price: "",
  billing_cycle: "MONTHLY",
  gig_limit: "0",
  applicant_limit: "",
  student_selection_limit: "",
  campaign_limit: "",
  storage_limit_mb: "0",
  feature_flags: {},
  is_active: true,
};

export default function CreatePackage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Package name is required.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid package price.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      billing_cycle: form.billing_cycle,
      gig_limit: Number(form.gig_limit),
      applicant_limit:
        form.applicant_limit === ""
          ? null
          : Number(form.applicant_limit),
      student_selection_limit:
        form.student_selection_limit === ""
          ? null
          : Number(form.student_selection_limit),
      campaign_limit:
        form.campaign_limit === ""
          ? null
          : Number(form.campaign_limit),
      storage_limit_mb: Number(form.storage_limit_mb),
      feature_flags: form.feature_flags,
      is_active: form.is_active,
    };

    try {
      setSaving(true);

      await api.post("/packages/", payload);

      setSuccess("Package created successfully.");

      setTimeout(() => {
        navigate("/admin/packages");
      }, 800);
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data)
          .map(([key, value]) => {
            const message = Array.isArray(value)
              ? value.join(", ")
              : typeof value === "object"
                ? JSON.stringify(value)
                : value;

            return `${key}: ${message}`;
          })
          .join("\n");

        setError(messages || "Failed to create package.");
      } else {
        setError("Failed to create package. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/admin/packages")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Back to All Packages
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Create Package
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Configure a new subscription package for brands.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
          <Package size={25} className="text-indigo-600" />
        </div>
      </div>

      {error && (
        <div className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-semibold text-gray-900">
              Package Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Basic details and subscription pricing.
            </p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Package Name *
              </label>
              <input
                required
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Professional"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Price (BDT) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                placeholder="e.g. 1500"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Billing Cycle *
              </label>
              <select
                required
                className={inputClass}
                value={form.billing_cycle}
                onChange={(e) => updateField("billing_cycle", e.target.value)}
              >
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Initial Status
              </label>
              <select
                className={inputClass}
                value={form.is_active ? "true" : "false"}
                onChange={(e) => updateField("is_active", e.target.value === "true")}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium">
                Description
              </label>
              <textarea
                rows={4}
                className={inputClass}
                placeholder="Describe what this package offers..."
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-semibold text-gray-900">
              Package Quotas
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Set usage limits for brands.
            </p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2">
            {[
              ["gig_limit", "GIG Limit", "0"],
              ["applicant_limit", "Applicant Limit", "Blank = Unlimited"],
              ["student_selection_limit", "Student Selection Limit", "Blank = Unlimited"],
              ["campaign_limit", "Campaign Limit", "Blank = Unlimited"],
              ["storage_limit_mb", "Storage Limit (MB)", "0"],
            ].map(([field, label, placeholder]) => (
              <div key={field}>
                <label className="mb-1.5 block text-sm font-medium">
                  {label}
                </label>

                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  placeholder={placeholder}
                  value={form[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                />

                <p className="mt-1 text-xs text-gray-400">
                  {field === "storage_limit_mb"
                    ? "Storage quota is measured in MB."
                    : field === "gig_limit"
                      ? "Maximum number of GIGs allowed."
                      : "Leave blank for unlimited usage."}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex gap-3">
            <Info size={20} className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-900">
                Package Configuration
              </p>
              <p className="mt-1 text-sm text-blue-800">
                Feature flags are currently initialized as an empty object.
                Additional feature configuration can be added when the
                platform feature rules are finalized.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/admin/packages")}
            className="rounded-lg border px-5 py-3 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? "Creating..." : "Create Package"}
          </button>
        </div>
      </form>
    </div>
  );
}
