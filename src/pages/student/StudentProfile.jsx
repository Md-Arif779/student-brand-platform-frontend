
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Pencil,
  Save,
  X,
  Camera,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Mail,
  FileText,
  Sparkles,
  ExternalLink,
} from "lucide-react";

import api from "../../api/axios";
import { API_ENDPOINTS } from "../../api/endpoints";

const BACKEND_ORIGIN = "http://127.0.0.1:8000";

const initialForm = {
  full_name: "",
  date_of_birth: "",
  gender: "",
  bio: "",
  location: "",
};

const getProfileData = (response) => {
  return response?.data?.data ?? null;
};

// ==========================================
// MEDIA URL HELPER
// ==========================================

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  const value = url.trim();

  if (!value) return "";

  // Local preview and data URLs should remain unchanged.
  if (
    value.startsWith("blob:") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  // Absolute URL: correct frontend localhost URLs if necessary.
  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    try {
      const parsedUrl = new URL(value);

      const isLocalFrontend =
        ["localhost", "127.0.0.1"].includes(
          parsedUrl.hostname
        ) &&
        parsedUrl.port === "5173";

      if (isLocalFrontend) {
        return `${BACKEND_ORIGIN}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
      }

      return value;
    } catch {
      return value;
    }
  }

  // Relative media path.
  const cleanPath = value.startsWith("/")
    ? value
    : `/${value}`;

  return `${BACKEND_ORIGIN}${cleanPath}`;
};

// ==========================================
// ERROR HANDLER
// ==========================================

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (data && typeof data === "object") {
    return Object.entries(data)
      .flatMap(([field, value]) => {
        const messages = Array.isArray(value)
          ? value
          : [value];

        return messages
          .filter((item) => typeof item === "string")
          .map(
            (item) =>
              `${field.replaceAll("_", " ")}: ${item}`
          );
      })
      .join(" ");
  }

  return "Something went wrong. Please try again.";
};

// ==========================================
// HELPERS
// ==========================================

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatDate(date) {
  if (!date) return "Not provided";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ==========================================
// INFO CARD
// ==========================================

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon size={18} />
      </div>

      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

// ==========================================
// FORM FIELD
// ==========================================

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  children,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {children || (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        />
      )}
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function StudentProfile() {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(initialForm);
  const [profile, setProfile] = useState(null);

  const [profileExists, setProfileExists] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // FETCH PROFILE
  // ==========================================

  const fetchProfile = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await api.get(
        API_ENDPOINTS.STUDENT.PROFILE
      );

      const data = getProfileData(response);

      if (data) {
        setProfile(data);
        setProfileExists(true);
        setIsEditing(false);

        setFormData({
          full_name: data.full_name || "",
          date_of_birth: data.date_of_birth || "",
          gender: data.gender || "",
          bio: data.bio || "",
          location: data.location || "",
        });

        setPhotoPreview(
          getMediaUrl(data.profile_photo)
        );

        setImageFailed(false);
      } else {
        setProfile(null);
        setProfileExists(false);
        setIsEditing(true);
        setFormData(initialForm);
        setPhotoPreview("");
        setImageFailed(false);
      }
    } catch (err) {
      console.error(
        "STUDENT PROFILE FETCH ERROR:",
        err
      );

      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Revoke temporary preview URLs when replaced or unmounted.
  useEffect(() => {
    return () => {
      if (photoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Profile photo must be smaller than 5MB."
      );

      event.target.value = "";
      return;
    }

    setError("");
    setSelectedPhoto(file);
    setImageFailed(false);

    const preview = URL.createObjectURL(file);
    setPhotoPreview(preview);
  };

  // ==========================================
  // EDIT PROFILE
  // ==========================================

  const startEditing = () => {
    setMessage("");
    setError("");
    setSelectedPhoto(null);
    setImageFailed(false);

    setFormData({
      full_name: profile?.full_name || "",
      date_of_birth: profile?.date_of_birth || "",
      gender: profile?.gender || "",
      bio: profile?.bio || "",
      location: profile?.location || "",
    });

    setPhotoPreview(
      getMediaUrl(profile?.profile_photo)
    );

    setIsEditing(true);
  };

  const cancelEditing = () => {
    if (!profileExists || !profile) return;

    setFormData({
      full_name: profile.full_name || "",
      date_of_birth: profile.date_of_birth || "",
      gender: profile.gender || "",
      bio: profile.bio || "",
      location: profile.location || "",
    });

    setPhotoPreview(
      getMediaUrl(profile.profile_photo)
    );

    setSelectedPhoto(null);
    setImageFailed(false);
    setIsEditing(false);
    setError("");
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const fullName = formData.full_name.trim();

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    // Skills are intentionally excluded.
    // Skills & Interests are managed separately.

    const payload = {
      full_name: fullName,
      date_of_birth: formData.date_of_birth || null,
      gender: formData.gender,
      bio: formData.bio.trim(),
      location: formData.location.trim(),
    };

    setIsSaving(true);

    try {
      let requestData = payload;

      if (selectedPhoto) {
        const multipartData = new FormData();

        multipartData.append(
          "full_name",
          payload.full_name
        );

        multipartData.append(
          "date_of_birth",
          payload.date_of_birth || ""
        );

        multipartData.append(
          "gender",
          payload.gender
        );

        multipartData.append(
          "bio",
          payload.bio
        );

        multipartData.append(
          "location",
          payload.location
        );

        multipartData.append(
          "profile_photo",
          selectedPhoto
        );

        requestData = multipartData;
      }

      const response = profileExists
        ? await api.put(
            API_ENDPOINTS.STUDENT.PROFILE,
            requestData
          )
        : await api.post(
            API_ENDPOINTS.STUDENT.PROFILE,
            requestData
          );

      const savedProfile = getProfileData(response);

      if (savedProfile) {
        setProfile(savedProfile);

        setFormData({
          full_name: savedProfile.full_name || "",
          date_of_birth:
            savedProfile.date_of_birth || "",
          gender: savedProfile.gender || "",
          bio: savedProfile.bio || "",
          location: savedProfile.location || "",
        });

        setPhotoPreview(
          getMediaUrl(savedProfile.profile_photo)
        );

        setImageFailed(false);
      } else {
        await fetchProfile();
      }

      setProfileExists(true);
      setIsEditing(false);
      setSelectedPhoto(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMessage(
        response.data?.message ||
          "Your profile has been saved successfully."
      );
    } catch (err) {
      console.error(
        "STUDENT PROFILE SAVE ERROR:",
        err
      );

      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your student profile...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // FETCH ERROR
  // ==========================================

  if (error && !profileExists && !isEditing) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="shrink-0 text-red-600" />

          <div>
            <h2 className="font-semibold text-red-800">
              Unable to load your profile
            </h2>

            <p className="mt-1 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchProfile}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">

      {/* PAGE HEADING */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/student/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Student Profile
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage your personal identity and build your
            student profile for future opportunities.
          </p>
        </div>

        {profileExists && !isEditing && (
          <button
            type="button"
            onClick={fetchProfile}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        )}
      </div>

      {/* FEEDBACK */}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <CheckCircle2 size={19} className="shrink-0" />
          <p>{message}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* ====================================== */}
      {/* EDIT MODE */}
      {/* ====================================== */}

      {isEditing ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 px-6 py-6 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
                {profileExists ? (
                  <Pencil size={21} />
                ) : (
                  <Sparkles size={21} />
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {profileExists
                    ? "Edit Personal Information"
                    : "Create Your Student Profile"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {profileExists
                    ? "Update your information whenever necessary."
                    : "Let's start by getting to know you."}
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-7 p-6 sm:p-8"
          >

            {/* PROFILE PHOTO */}

            <div>
              <h3 className="mb-4 text-sm font-bold text-slate-800">
                Profile Photo
              </h3>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-50 shadow-md">
                  {photoPreview && !imageFailed ? (
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={38}
                      className="text-blue-400"
                    />
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Camera size={17} />
                    Upload Photo
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    JPG, PNG or other image formats. Maximum 5MB.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* BASIC INFORMATION */}

            <div>
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-900">
                  Basic Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Enter your personal details.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <FormField
                  label="Full Name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />

                <FormField
                  label="Date of Birth"
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                />

                <FormField label="Gender" name="gender">
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="">Select gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </FormField>

                <FormField
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, District"
                />

              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* SKILLS & INTERESTS */}

            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Skills & Interests
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your skills, proficiency levels and interests separately.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">
                      Manage Your Skills
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      Add skills, select proficiency levels and manage your interests.
                    </p>
                  </div>

                  <Link
                    to="/student/skills"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Manage Skills
                    <ExternalLink size={15} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* ABOUT */}

            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  About You
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Introduce yourself to brands and opportunities.
                </p>
              </div>

              <textarea
                id="bio"
                name="bio"
                rows={5}
                maxLength={1000}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Write a short introduction about yourself, your interests and what you enjoy doing..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {formData.bio.length}/1000 characters
              </p>
            </div>

            {/* ACTIONS */}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

              {profileExists && (
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <X size={17} />
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    {profileExists
                      ? "Update Profile"
                      : "Save Profile"}
                  </>
                )}
              </button>

            </div>
          </form>
        </div>
      ) : (

        /* ====================================== */
        /* VIEW MODE */
        /* ====================================== */

        <div className="space-y-6">

          {/* PROFILE HERO */}

          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-32 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 sm:h-40" />

            <div className="px-6 pb-6 sm:px-8">
              <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">

                <div className="flex items-end gap-4">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 shadow-lg sm:h-32 sm:w-32">

                    {profile?.profile_photo && !imageFailed ? (
                      <img
                        src={getMediaUrl(profile.profile_photo)}
                        alt={profile.full_name || "Student profile"}
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-bold text-blue-600">
                        {getInitials(profile?.full_name) || "S"}
                      </span>
                    )}

                  </div>

                  <div className="min-w-0 pb-1">
                    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                      {profile?.full_name}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Student Profile
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
                >
                  <Pencil size={17} />
                  Edit Profile
                </button>

              </div>

              {profile?.bio && (
                <p className="mt-6 max-w-3xl text-sm leading-7 text-slate-600">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {/* PERSONAL INFORMATION */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Personal Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your saved personal details.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={20} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <InfoCard
                icon={UserRound}
                label="Full Name"
                value={profile?.full_name}
              />

              <InfoCard
                icon={CalendarDays}
                label="Date of Birth"
                value={formatDate(profile?.date_of_birth)}
              />

              <InfoCard
                icon={UserRound}
                label="Gender"
                value={
                  profile?.gender
                    ? profile.gender.charAt(0) +
                      profile.gender.slice(1).toLowerCase()
                    : "Not provided"
                }
              />

              <InfoCard
                icon={MapPin}
                label="Location"
                value={profile?.location}
              />

              <InfoCard
                icon={Mail}
                label="Profile Status"
                value="Profile Created"
              />

              <InfoCard
                icon={FileText}
                label="About"
                value={profile?.bio ? "Added" : "Not added"}
              />

            </div>
          </div>

          {/* SKILLS */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Skills
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your skills and proficiency levels.
                </p>
              </div>

              <BriefcaseBusiness
                className="text-blue-600"
                size={22}
              />
            </div>

            {Array.isArray(profile?.skills) &&
            profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => {
                  const skillName =
                    typeof skill === "object" && skill !== null
                      ? skill.name
                      : skill;

                  const skillLevel =
                    typeof skill === "object" && skill !== null
                      ? skill.level
                      : null;

                  if (!skillName) return null;

                  return (
                    <div
                      key={`${skillName}-${index}`}
                      className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2"
                    >
                      <span className="text-sm font-medium text-blue-700">
                        {skillName}
                      </span>

                      {skillLevel && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600">
                          {skillLevel}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <BriefcaseBusiness
                  size={26}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm font-medium text-slate-600">
                  No skills added yet.
                </p>

                <Link
                  to="/student/skills"
                  className="mt-2 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                  Add your skills
                </Link>
              </div>
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <Link
                to="/student/skills"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Manage Skills & Interests
                <ExternalLink size={15} />
              </Link>
            </div>
          </div>

          {/* NEXT STEP */}

          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                <Sparkles size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Continue building your student profile
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Keep your academic information, university
                  verification, skills and portfolio up to date
                  to prepare for student opportunities.
                </p>

                <Link
                  to="/student/education"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
                >
                  View Education Information
                  <ExternalLink size={15} />
                </Link>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
