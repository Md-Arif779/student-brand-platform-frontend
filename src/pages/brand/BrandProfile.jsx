
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const initialForm = {
  company_name: "",
  description: "",
  website: "",
  industry: "",
  company_size: "",
  founded_year: "",
  company_type: "",
  company_email: "",
  contact_person: "",
  contact_person_designation: "",
  contact_phone: "",
  country: "Bangladesh",
  city: "",
  business_address: "",
  facebook_url: "",
  linkedin_url: "",
  instagram_url: "",
};

const steps = [
  {
    title: "Company Information",
    description: "Tell us about your company.",
    fields: [
      "company_name",
      "industry",
      "website",
      "company_size",
      "founded_year",
      "company_type",
      "description",
    ],
  },
  {
    title: "Brand Identity",
    description: "Upload your company logo and cover image.",
    fields: [],
  },
  {
    title: "Contact Information",
    description: "Add your company's contact details.",
    fields: [
      "company_email",
      "contact_person",
      "contact_person_designation",
      "contact_phone",
    ],
  },
  {
    title: "Business Location",
    description: "Where is your company located?",
    fields: ["country", "city", "business_address"],
  },
  {
    title: "Social Presence",
    description: "Connect your social media profiles.",
    fields: ["facebook_url", "linkedin_url", "instagram_url"],
  },
];

const industries = [
  "Digital Marketing",
  "Information Technology",
  "Education",
  "E-commerce",
  "Fashion & Lifestyle",
  "Food & Beverage",
  "Healthcare",
  "Finance",
  "Media & Entertainment",
  "Telecommunications",
  "Manufacturing",
  "Other",
];

const companySizes = ["1-10", "11-50", "51-200", "201-500", "500+"];

const companyTypes = [
  "Private Limited Company",
  "Public Limited Company",
  "Partnership",
  "Sole Proprietorship",
  "Startup",
  "NGO",
  "Other",
];

const STORAGE_KEY = "brand_profile_editor";

const getMediaUrl = (url) => {
  if (!url) return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  const origin = (api.defaults.baseURL || "").replace(/\/api\/v1\/?$/, "");
  return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
};

const getErrorMessage = (err) => {
  const data = err.response?.data;

  if (data && typeof data === "object") {
    const messages = Object.entries(data)
      .map(([field, value]) => {
        const message = Array.isArray(value)
          ? value.join(" ")
          : typeof value === "string"
            ? value
            : "";

        return message ? `${field}: ${message}` : "";
      })
      .filter(Boolean);

    if (messages.length) return messages.join(" | ");
    if (data.detail) return data.detail;
  }

  return "Unable to save company profile. Please try again.";
};

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  rows,
  options,
}) {
  const commonClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {options ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={commonClass}
        >
          <option value="">Select {label}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`${commonClass} resize-y`}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={commonClass}
        />
      )}
    </div>
  );
}

function ImageUpload({
  title,
  description,
  preview,
  onChange,
  wide = false,
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-slate-700">{title}</p>

      <label
        className={`group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-blue-400 hover:bg-blue-50 ${
          wide ? "h-48" : "h-52"
        }`}
      >
        {preview ? (
          <img
            src={preview}
            alt={title}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="p-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 16V4m-5 5 5-5 5 5" />
                <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Click to upload
            </p>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
        )}

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={onChange}
        />
      </label>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function SectionCard({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-base font-bold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

export default function BrandProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [profileData, setProfileData] = useState(null);

  const [profileExists, setProfileExists] = useState(false);
  const [isEditing, setIsEditing] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "true"
  );

  const [currentStep, setCurrentStep] = useState(() => {
    const savedStep = Number(localStorage.getItem(`${STORAGE_KEY}_step`));
    return Number.isInteger(savedStep) && savedStep >= 0 && savedStep < 5
      ? savedStep
      : 0;
  });

  const [logoFile, setLogoFile] = useState(null);
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await api.get("/brand/profile/");
        if (!active) return;

        const data = response.data;

        setProfileExists(true);
        setProfileData(data);

        setForm((previous) => ({
          ...previous,
          ...Object.fromEntries(
            Object.keys(initialForm).map((key) => [
              key,
              data[key] ?? previous[key],
            ])
          ),
        }));

        setLogoPreview(getMediaUrl(data.logo));
        setCoverPreview(getMediaUrl(data.cover_image));

        // If the user was editing before reload, resume that editing session.
        const wasEditing = localStorage.getItem(STORAGE_KEY) === "true";
        setIsEditing(wasEditing);

        if (!wasEditing) {
          setCurrentStep(0);
        }
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 404) {
          setProfileExists(false);
          setIsEditing(true);
          localStorage.setItem(STORAGE_KEY, "true");
        } else {
          setError(
            err.response?.data?.detail ||
              "Unable to load company profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_step`, String(currentStep));
  }, [currentStep]);

  useEffect(() => {
    return () => {
      if (logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
      if (coverPreview.startsWith("blob:")) {
        URL.revokeObjectURL(coverPreview);
      }
    };
  }, [logoPreview, coverPreview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleImageChange = (event, imageType) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    if (imageType === "logo") {
      setLogoFile(file);
      setLogoPreview(previewUrl);
    } else {
      setCoverImageFile(file);
      setCoverPreview(previewUrl);
    }
  };

  const validateStep = () => {
    if (currentStep === 0 && !form.company_name.trim()) {
      setError("Company name is required.");
      return false;
    }

    return true;
  };

  const buildFormData = (fields = null, includeAll = false) => {
    const formData = new FormData();

    const selectedFields = includeAll
      ? Object.keys(form)
      : fields || [];

    selectedFields.forEach((key) => {
      const value = form[key];

      if (value !== null && value !== undefined && value !== "") {
        formData.append(key, value);
      }
    });

    // Include new image files only. Existing image URLs are never sent as files.
    if ((includeAll || currentStep === 1) && logoFile instanceof File) {
      formData.append("logo", logoFile);
    }

    if (
      (includeAll || currentStep === 1) &&
      coverImageFile instanceof File
    ) {
      formData.append("cover_image", coverImageFile);
    }

    return formData;
  };

  const saveProfileData = async (formData) => {
    let response;

    if (profileExists) {
      response = await api.patch("/brand/profile/", formData);
    } else {
      response = await api.post("/brand/profile/", formData);
    }

    const data = response.data || {};

    setProfileExists(true);
    setProfileData((previous) => ({ ...(previous || {}), ...data }));

    // The first successful step creates the profile.
    // Future steps update that same profile.
    if (data.logo) setLogoPreview(getMediaUrl(data.logo));
    if (data.cover_image) setCoverPreview(getMediaUrl(data.cover_image));

    setLogoFile(null);
    setCoverImageFile(null);

    return data;
  };

  const handleNext = async () => {
    setError("");
    setSuccess("");

    if (!validateStep()) return;

    setSaving(true);

    try {
      const fields = steps[currentStep].fields;
      const formData = buildFormData(fields);

      // Save this step before moving to the next one.
      await saveProfileData(formData);

      setSuccess("This step has been saved successfully.");
      setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
    } catch (err) {
      console.error("BRAND PROFILE STEP SAVE ERROR:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePrevious = () => {
    setError("");
    setSuccess("");
    setCurrentStep((previous) => Math.max(previous - 1, 0));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.company_name.trim()) {
      setCurrentStep(0);
      setError("Company name is required.");
      return;
    }

    setSaving(true);

    try {
      const formData = buildFormData(null, true);
      await saveProfileData(formData);

      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(`${STORAGE_KEY}_step`);

      setIsEditing(false);
      setCurrentStep(0);
      setSuccess("Company profile saved successfully.");

      // Refresh profile details from backend after saving.
      const response = await api.get("/brand/profile/");
      setProfileData(response.data);

      setForm((previous) => ({
        ...previous,
        ...Object.fromEntries(
          Object.keys(initialForm).map((key) => [
            key,
            response.data[key] ?? previous[key],
          ])
        ),
      }));

      setLogoPreview(getMediaUrl(response.data.logo));
      setCoverPreview(getMediaUrl(response.data.cover_image));
    } catch (err) {
      console.error("BRAND PROFILE SAVE ERROR:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const startEditing = () => {
    setError("");
    setSuccess("");
    setCurrentStep(0);
    setIsEditing(true);
    localStorage.setItem(STORAGE_KEY, "true");
    localStorage.setItem(`${STORAGE_KEY}_step`, "0");
  };

  const cancelEditing = () => {
    if (!profileExists) return;

    // Restore the last saved profile values.
    if (profileData) {
      setForm((previous) => ({
        ...previous,
        ...Object.fromEntries(
          Object.keys(initialForm).map((key) => [
            key,
            profileData[key] ?? initialForm[key],
          ])
        ),
      }));

      setLogoPreview(getMediaUrl(profileData.logo));
      setCoverPreview(getMediaUrl(profileData.cover_image));
    }

    setLogoFile(null);
    setCoverImageFile(null);
    setError("");
    setSuccess("");

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(`${STORAGE_KEY}_step`);

    setIsEditing(false);
    setCurrentStep(0);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading company profile...
          </p>
        </div>
      </div>
    );
  }

  // VIEW MODE: show the saved company profile.
  if (profileExists && !isEditing && profileData) {
    const logo = getMediaUrl(profileData.logo);
    const cover = getMediaUrl(profileData.cover_image);

    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Brand Workspace
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
                Company Profile
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage and review your company information.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/brand/dashboard")}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Back to Dashboard
              </button>

              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
                </svg>
                Edit Profile
              </button>
            </div>
          </div>

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Company cover and identity */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-48 bg-gradient-to-r from-slate-900 via-blue-900 to-blue-700 sm:h-64">
              {cover && (
                <img
                  src={cover}
                  alt="Company cover"
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-blue-950/50 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-7 sm:left-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
                  Company profile
                </p>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  {profileData.company_name}
                </h2>
                <p className="mt-2 text-sm text-blue-100">
                  {[profileData.industry, profileData.city, profileData.country]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-8">
              <div className="-mt-10 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                {logo ? (
                  <img
                    src={logo}
                    alt="Company logo"
                    className="h-full w-full object-contain"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <svg
                    className="h-10 w-10 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
                  </svg>
                )}
              </div>

              <div className="min-w-0 flex-1 pb-1">
                <h3 className="text-lg font-bold text-slate-900">
                  {profileData.company_name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {profileData.website || "Company website not added"}
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Profile Saved
              </span>
            </div>
          </section>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <SectionCard title="Company Information">
              <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem label="Company Name" value={profileData.company_name} />
                <InfoItem label="Industry" value={profileData.industry} />
                <InfoItem label="Website" value={profileData.website} />
                <InfoItem label="Company Size" value={profileData.company_size} />
                <InfoItem label="Founded Year" value={profileData.founded_year} />
                <InfoItem label="Company Type" value={profileData.company_type} />
                <div className="sm:col-span-2">
                  <InfoItem
                    label="Company Description"
                    value={profileData.description}
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Contact Information">
              <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem label="Company Email" value={profileData.company_email} />
                <InfoItem label="Contact Person" value={profileData.contact_person} />
                <InfoItem
                  label="Designation"
                  value={profileData.contact_person_designation}
                />
                <InfoItem label="Contact Phone" value={profileData.contact_phone} />
              </div>
            </SectionCard>

            <SectionCard title="Business Location">
              <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem label="Country" value={profileData.country} />
                <InfoItem label="City" value={profileData.city} />
                <div className="sm:col-span-2">
                  <InfoItem
                    label="Business Address"
                    value={profileData.business_address}
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Social Presence">
              <div className="grid gap-5">
                <InfoItem label="Facebook" value={profileData.facebook_url} />
                <InfoItem label="LinkedIn" value={profileData.linkedin_url} />
                <InfoItem label="Instagram" value={profileData.instagram_url} />
              </div>
            </SectionCard>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">
                Need to change company details?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                You can update your company information and brand identity anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={startEditing}
              className="shrink-0 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Edit Company Profile
            </button>
          </div>
        </div>
      </main>
    );
  }

  // EDIT MODE: five-step company profile form.
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Brand Workspace
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              {profileExists ? "Edit Company Profile" : "Set Up Your Company"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Complete your company information and build your brand identity.
            </p>
          </div>

          {profileExists && (
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel Editing
            </button>
          )}
        </div>

        {/* Step progress */}
        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Step {currentStep + 1} of {steps.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {steps[currentStep].description}
              </p>
            </div>

            <p className="text-sm font-bold text-blue-700">
              {Math.round(((currentStep + 1) / steps.length) * 100)}%
            </p>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${((currentStep + 1) / steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="mt-6 hidden grid-cols-5 gap-3 md:grid">
            {steps.map((step, index) => (
              <button
                type="button"
                key={step.title}
                onClick={() => {
                  if (index <= currentStep && !saving) {
                    setError("");
                    setSuccess("");
                    setCurrentStep(index);
                  }
                }}
                className="text-left"
              >
                <div
                  className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    index === currentStep
                      ? "bg-blue-600 text-white"
                      : index < currentStep
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index < currentStep ? "✓" : index + 1}
                </div>
                <p
                  className={`text-xs font-semibold ${
                    index === currentStep
                      ? "text-blue-700"
                      : "text-slate-500"
                  }`}
                >
                  {step.title}
                </p>
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
            <h2 className="text-xl font-bold text-slate-900">
              {steps[currentStep].title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {steps[currentStep].description}
            </p>
          </div>

          <div className="space-y-6 px-6 py-7 sm:px-8">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            {/* STEP 1 */}
            {currentStep === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field
                    label="Company Name"
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    placeholder="Enter your company name"
                    required
                  />
                </div>

                <Field
                  label="Industry"
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  options={industries}
                />

                <Field
                  label="Company Website"
                  name="website"
                  type="url"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />

                <Field
                  label="Company Size"
                  name="company_size"
                  value={form.company_size}
                  onChange={handleChange}
                  options={companySizes}
                />

                <Field
                  label="Founded Year"
                  name="founded_year"
                  type="number"
                  value={form.founded_year}
                  onChange={handleChange}
                  placeholder="e.g. 2020"
                />

                <div className="sm:col-span-2">
                  <Field
                    label="Company Type"
                    name="company_type"
                    value={form.company_type}
                    onChange={handleChange}
                    options={companyTypes}
                  />
                </div>

                <div className="sm:col-span-2">
                  <Field
                    label="Company Description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Tell us about your company..."
                    rows={5}
                  />
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-blue-900">
                    Make your brand recognizable
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-700">
                    Upload your company logo and cover image. These images help
                    students recognize your company.
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <ImageUpload
                    title="Company Logo"
                    description="PNG, JPG or WEBP · Max 5 MB"
                    preview={logoPreview}
                    onChange={(event) => handleImageChange(event, "logo")}
                  />

                  <ImageUpload
                    title="Company Cover Image"
                    description="PNG, JPG or WEBP · Max 5 MB"
                    preview={coverPreview}
                    onChange={(event) => handleImageChange(event, "cover")}
                    wide
                  />
                </div>

                <p className="text-xs text-slate-500">
                  Leave an existing image unchanged if you do not want to
                  replace it.
                </p>
              </div>
            )}

            {/* STEP 3 */}
            {currentStep === 2 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Company Email"
                  name="company_email"
                  type="email"
                  value={form.company_email}
                  onChange={handleChange}
                  placeholder="contact@example.com"
                />

                <Field
                  label="Contact Person"
                  name="contact_person"
                  value={form.contact_person}
                  onChange={handleChange}
                  placeholder="Full name"
                />

                <Field
                  label="Designation"
                  name="contact_person_designation"
                  value={form.contact_person_designation}
                  onChange={handleChange}
                  placeholder="e.g. Marketing Manager"
                />

                <Field
                  label="Contact Phone"
                  name="contact_phone"
                  type="tel"
                  value={form.contact_phone}
                  onChange={handleChange}
                  placeholder="+8801XXXXXXXXX"
                />
              </div>
            )}

            {/* STEP 4 */}
            {currentStep === 3 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Bangladesh"
                />

                <Field
                  label="City"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Dhaka"
                />

                <div className="sm:col-span-2">
                  <Field
                    label="Business Address"
                    name="business_address"
                    value={form.business_address}
                    onChange={handleChange}
                    placeholder="Enter your complete business address"
                    rows={4}
                  />
                </div>
              </div>
            )}

            {/* STEP 5 */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <Field
                  label="Facebook Page"
                  name="facebook_url"
                  type="url"
                  value={form.facebook_url}
                  onChange={handleChange}
                  placeholder="https://facebook.com/yourcompany"
                />

                <Field
                  label="LinkedIn Page"
                  name="linkedin_url"
                  type="url"
                  value={form.linkedin_url}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/company/yourcompany"
                />

                <Field
                  label="Instagram Profile"
                  name="instagram_url"
                  type="url"
                  value={form.instagram_url}
                  onChange={handleChange}
                  placeholder="https://instagram.com/yourcompany"
                />
              </div>
            )}
          </div>

          {/* Form navigation */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 0 || saving}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save & Continue →"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving Profile..."
                  : "Save & Complete Profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
