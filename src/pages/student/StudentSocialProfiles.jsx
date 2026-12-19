import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  RefreshCw,
  X,
  Link2,
  Globe,
  Save,
} from "lucide-react";

import api from "../../api/axios";

const API_URL = "/student/social-profiles/";

const PLATFORMS = [
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "GITHUB", label: "GitHub" },
  { value: "BEHANCE", label: "Behance" },
  { value: "DRIBBBLE", label: "Dribbble" },
  { value: "FACEBOOK", label: "Facebook" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "YOUTUBE", label: "YouTube" },
  { value: "OTHER", label: "Other" },
];

const emptyForm = {
  platform: "LINKEDIN",
  url: "",
};

const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (!data) return "Something went wrong. Please try again.";

  if (typeof data === "string") return data;

  if (data.detail) return data.detail;
  if (data.message) return data.message;

  const firstError = Object.values(data).flat()[0];

  return typeof firstError === "string"
    ? firstError
    : "Please check your information and try again.";
};

const getPlatformLabel = (value) => {
  return (
    PLATFORMS.find((platform) => platform.value === value)?.label ||
    value
  );
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function StudentSocialProfiles() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(API_URL);

      const result =
        response.data?.data ??
        response.data?.results ??
        response.data;

      setProfiles(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (profile) => {
    setEditingId(profile.id);

    setForm({
      platform: profile.platform,
      url: profile.url || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.platform || !form.url.trim()) {
      setError("Please select a platform and enter your profile URL.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        platform: form.platform,
        url: form.url.trim(),
      };

      if (editingId) {
        await api.put(`${API_URL}${editingId}/`, payload);
        setSuccess("Social profile updated successfully.");
      } else {
        await api.post(API_URL, payload);
        setSuccess("Social profile added successfully.");
      }

      closeForm();
      await fetchProfiles();

      setSuccess(
        editingId
          ? "Social profile updated successfully."
          : "Social profile added successfully."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (profile) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove your ${getPlatformLabel(
        profile.platform
      )} profile?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(profile.id);
      setError("");
      setSuccess("");

      await api.delete(`${API_URL}${profile.id}/`);

      setProfiles((previous) =>
        previous.filter((item) => item.id !== profile.id)
      );

      setSuccess("Social profile removed successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Student Account
            </p>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Social Profiles
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Connect your professional and social profiles to showcase
              your online presence.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProfiles}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus size={17} />
              Add Social Profile
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && !showForm && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Summary */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Connected Profiles
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {profiles.length}
                </h2>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Globe size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Available Platforms
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {PLATFORMS.length}
                </h2>
              </div>

              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Link2 size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? "Edit Social Profile" : "Add Social Profile"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your public profile information.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Platform <span className="text-red-500">*</span>
                </label>

                <select
                  name="platform"
                  value={form.platform}
                  onChange={handleChange}
                  required
                  disabled={!!editingId}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                >
                  {PLATFORMS.map((platform) => (
                    <option
                      key={platform.value}
                      value={platform.value}
                    >
                      {platform.label}
                    </option>
                  ))}
                </select>

                {editingId && (
                  <p className="mt-1 text-xs text-gray-500">
                    Platform cannot be changed while editing.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Profile URL <span className="text-red-500">*</span>
                </label>

                <input
                  type="url"
                  name="url"
                  value={form.url}
                  onChange={handleChange}
                  placeholder="https://www.linkedin.com/in/your-profile"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Enter the full public URL of your profile.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Profile"
                    : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Profiles */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Connected Social Profiles
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your professional and social links.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {loading ? (
              <div className="flex justify-center py-16">
                <RefreshCw
                  className="animate-spin text-indigo-600"
                  size={28}
                />
              </div>
            ) : profiles.length === 0 ? (
              <div className="py-14 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Globe size={30} />
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                  No Social Profiles Yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                  Add your LinkedIn, GitHub or other social profiles to
                  help brands learn more about you.
                </p>

                <button
                  onClick={openAddForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={17} />
                  Add Your First Profile
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Link2 size={23} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900">
                            {getPlatformLabel(profile.platform)}
                          </h3>

                          <p className="mt-1 text-xs text-gray-500">
                            Added {formatDate(profile.created_at)}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Connected
                      </span>
                    </div>

                    <div className="mt-5 rounded-lg bg-gray-50 p-3">
                      <p className="break-all text-sm text-gray-600">
                        {profile.url}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={profile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        Visit Profile
                        <ExternalLink size={15} />
                      </a>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(profile)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(profile)}
                          disabled={deletingId === profile.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          {deletingId === profile.id
                            ? "Removing..."
                            : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}