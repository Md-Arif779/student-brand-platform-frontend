
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  FileText,
  LoaderCircle,
  MapPin,
  Plus,
  Trash2,
  CreditCard,
  Package,
  Check,
} from "lucide-react";

import api from "../../api/axios";

// ---------------------------------------------
// Initial Form Data
// ---------------------------------------------

const initialForm = {
  title: "",
  category: "",
  description: "",
  gig_type: "INDIVIDUAL",
  requirements: "",
  work_mode: "REMOTE",
  country: "Bangladesh",
  city: "",
  area: "",
  required_students: 1,
  applicant_limit: "",
  compensation_type: "PER_STUDENT",
  compensation_amount: "",
  currency: "BDT",
  payment_terms: "",
  application_deadline: "",
  work_start_date: "",
  submission_deadline: "",
  revision_policy: "",
  cancellation_rules: "",
};

const initialDeliverable = {
  title: "",
  description: "",
  quantity: 1,
};

const sections = [
  { id: "basic", label: "Basic Information", icon: FileText },
  { id: "requirements", label: "Requirements & Skills", icon: ClipboardList },
  { id: "work", label: "Work Details", icon: MapPin },
  { id: "compensation", label: "Compensation", icon: CircleDollarSign },
  { id: "timeline", label: "Timeline", icon: CalendarDays },
  {
    id: "deliverables",
    label: "Deliverables & Policies",
    icon: BriefcaseBusiness,
  },
  { id: "funding", label: "Funding Method", icon: CreditCard },
];

// ---------------------------------------------
// Helper Functions
// ---------------------------------------------

function getResponseData(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong. Please try again.";
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  const errors = data.errors || data;

  if (typeof errors === "object") {
    return Object.entries(errors)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : typeof messages === "string"
            ? messages
            : JSON.stringify(messages);

        return `${field.replaceAll("_", " ")}: ${message}`;
      })
      .join("\n");
  }

  return "Unable to complete the request.";
}

function formatDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function formatDate(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function formatDisplayDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ---------------------------------------------
// Reusable Components
// ---------------------------------------------

function Field({ label, required, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------
// Main Component
// ---------------------------------------------

export default function CreateGig() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const gigId = searchParams.get("id");
  const isEditMode = Boolean(gigId);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);

  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState("");

  const [deliverables, setDeliverables] = useState([
    { ...initialDeliverable },
  ]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [loadingGig, setLoadingGig] = useState(isEditMode);

  const [originalStatus, setOriginalStatus] = useState("");

  const [saving, setSaving] = useState(false);
  const [action, setAction] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ---------------------------------------------
  // Load Categories
  // ---------------------------------------------

  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);

        const response = await api.get("/categories/");
        const data = getResponseData(response);

        if (!mounted) return;

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        if (mounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (mounted) {
          setLoadingCategories(false);
        }
      }
    };

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  // ---------------------------------------------
  // Load Brand Subscriptions
  // ---------------------------------------------

  useEffect(() => {
    let mounted = true;

    const fetchSubscriptions = async () => {
      try {
        setLoadingSubscriptions(true);

        const response = await api.get(
          "/packages/brand/subscriptions/"
        );

        const data = getResponseData(response);

        if (!mounted) return;

        setSubscriptions(Array.isArray(data) ? data : []);
      } catch (err) {
        if (mounted) {
          setSubscriptions([]);
          setError(getErrorMessage(err));
        }
      } finally {
        if (mounted) {
          setLoadingSubscriptions(false);
        }
      }
    };

    fetchSubscriptions();

    return () => {
      mounted = false;
    };
  }, []);

  // ---------------------------------------------
  // Load Existing GIG for Edit Mode
  // ---------------------------------------------

  useEffect(() => {
    if (!isEditMode || loadingCategories) return;

    let mounted = true;

    const fetchGigForEditing = async () => {
      try {
        setLoadingGig(true);
        setError("");

        const response = await api.get(`/brand/gigs/${gigId}/`);

        const data = getResponseData(response);
        const gig = data?.gig ?? data?.data ?? data;

        if (!gig?.id) {
          throw new Error("Unable to load GIG information.");
        }

        if (!["DRAFT", "CHANGES_REQUIRED"].includes(gig.status)) {
          throw new Error(
            "Only Draft and Changes Required GIGs can be edited."
          );
        }

        if (!mounted) return;

        setOriginalStatus(gig.status);

        setForm({
          ...initialForm,

          title: gig.title ?? "",

          category: String(
            gig.category?.id ??
              gig.category_id ??
              gig.category ??
              ""
          ),

          description: gig.description ?? "",
          gig_type: gig.gig_type ?? "INDIVIDUAL",
          requirements: gig.requirements ?? "",
          work_mode: gig.work_mode ?? "REMOTE",

          country: gig.country ?? "Bangladesh",
          city: gig.city ?? "",
          area: gig.area ?? "",

          required_students: gig.required_students ?? 1,
          applicant_limit: gig.applicant_limit ?? "",

          compensation_type:
            gig.compensation_type ?? "PER_STUDENT",

          compensation_amount: gig.compensation_amount ?? "",
          currency: gig.currency ?? "BDT",
          payment_terms: gig.payment_terms ?? "",

          application_deadline: formatDateTimeLocal(
            gig.application_deadline
          ),

          work_start_date: formatDate(gig.work_start_date),

          submission_deadline: formatDate(
            gig.submission_deadline
          ),

          revision_policy: gig.revision_policy ?? "",
          cancellation_rules: gig.cancellation_rules ?? "",
        });

        const existingSubscriptionId =
          gig.subscription?.id ??
          gig.subscription_id ??
          gig.subscription ??
          "";

        setSelectedSubscriptionId(
          existingSubscriptionId
            ? String(existingSubscriptionId)
            : ""
        );

        const existingDeliverables = gig.deliverables_list;

        if (
          Array.isArray(existingDeliverables) &&
          existingDeliverables.length > 0
        ) {
          setDeliverables(
            existingDeliverables.map((item) => ({
              title: item.title ?? "",
              description: item.description ?? "",
              quantity: item.quantity ?? 1,
            }))
          );
        } else {
          setDeliverables([{ ...initialDeliverable }]);
        }
      } catch (err) {
        if (mounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (mounted) {
          setLoadingGig(false);
        }
      }
    };

    fetchGigForEditing();

    return () => {
      mounted = false;
    };
  }, [gigId, isEditMode, loadingCategories]);

  // ---------------------------------------------
  // Subscription Helpers
  // ---------------------------------------------

  const getGigRemaining = (subscription) => {
    const limit = Number(subscription.gig_limit ?? 0);
    const used = Number(subscription.gigs_used ?? 0);

    return Math.max(0, limit - used);
  };

  const activeSubscriptions = subscriptions.filter(
    (subscription) =>
      subscription.status === "ACTIVE" &&
      (
        getGigRemaining(subscription) > 0 ||
        String(subscription.id) === String(selectedSubscriptionId)
      )
  );

  const selectedSubscription = activeSubscriptions.find(
    (subscription) =>
      String(subscription.id) === String(selectedSubscriptionId)
  );

  // ---------------------------------------------
  // Form Field Handlers
  // ---------------------------------------------

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const selectFundingMethod = (gigType) => {
    updateField("gig_type", gigType);

    if (gigType === "INDIVIDUAL") {
      setSelectedSubscriptionId("");
    }

    setError("");
    setSuccess("");
  };

  const updateDeliverable = (index, name, value) => {
    setDeliverables((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [name]: value }
          : item
      )
    );

    setError("");
    setSuccess("");
  };

  const addDeliverable = () => {
    setDeliverables((previous) => [
      ...previous,
      { ...initialDeliverable },
    ]);
  };

  const removeDeliverable = (index) => {
    if (deliverables.length === 1) return;

    setDeliverables((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // ---------------------------------------------
  // Form Validation
  // ---------------------------------------------

  const validateForm = () => {
    if (!form.title.trim()) {
      return "GIG title is required.";
    }

    if (!form.category) {
      return "Please select a category.";
    }

    if (!form.description.trim()) {
      return "Description is required.";
    }

    if (
      !form.compensation_amount ||
      Number(form.compensation_amount) <= 0
    ) {
      return "Compensation amount must be greater than zero.";
    }

    if (Number(form.required_students) < 1) {
      return "Required students must be at least 1.";
    }

    if (
      form.applicant_limit &&
      Number(form.applicant_limit) <
        Number(form.required_students)
    ) {
      return "Applicant limit cannot be less than required students.";
    }

    if (!form.application_deadline) {
      return "Application deadline is required.";
    }

    if (!form.work_start_date) {
      return "Work start date is required.";
    }

    if (!form.submission_deadline) {
      return "Submission deadline is required.";
    }

    const applicationDate = new Date(
      form.application_deadline
    );

    const workStartDate = new Date(
      `${form.work_start_date}T00:00:00`
    );

    const submissionDate = new Date(
      `${form.submission_deadline}T00:00:00`
    );

    const now = new Date();

    if (applicationDate <= now) {
      return "Application deadline must be in the future.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      workStartDate < today ||
      submissionDate < today
    ) {
      return "Work and submission dates cannot be in the past.";
    }

    if (submissionDate < workStartDate) {
      return "Submission deadline cannot be before work start date.";
    }

    const applicationDay = new Date(
      applicationDate.getFullYear(),
      applicationDate.getMonth(),
      applicationDate.getDate()
    );

    if (applicationDay > workStartDate) {
      return "Application deadline cannot be after work start date.";
    }

    if (deliverables.length === 0) {
      return "At least one deliverable is required.";
    }

    for (let index = 0; index < deliverables.length; index += 1) {
      const item = deliverables[index];

      if (!item.title.trim()) {
        return `Deliverable ${index + 1}: title is required.`;
      }

      if (Number(item.quantity) < 1) {
        return `Deliverable ${index + 1}: quantity must be at least 1.`;
      }
    }

    // Membership requires an active subscription with available GIG quota.
    if (form.gig_type === "MEMBERSHIP") {
      if (!selectedSubscriptionId) {
        return "Please select an active package for this GIG.";
      }

      const chosenSubscription = activeSubscriptions.find(
        (subscription) =>
          String(subscription.id) === String(selectedSubscriptionId)
      );

      if (!chosenSubscription) {
        return "The selected package is not active or has no available GIG quota.";
      }

      if (
        getGigRemaining(chosenSubscription) <= 0 &&
        !(
          isEditMode &&
          String(chosenSubscription.id) ===
            String(selectedSubscriptionId)
        )
      ) {
        return "The selected package has no remaining GIG quota.";
      }
    }

    return "";
  };

  // ---------------------------------------------
  // Build API Payload
  // ---------------------------------------------

  const buildPayload = () => {
    const formattedDeliverables = deliverables.map(
      (item, index) => ({
        title: item.title.trim(),
        description: item.description.trim(),
        quantity: Number(item.quantity),
        sort_order: index,
      })
    );

    return {
      ...form,

      category: Number(form.category),

      required_students: Number(form.required_students),

      applicant_limit: form.applicant_limit
        ? Number(form.applicant_limit)
        : null,

      compensation_amount: Number(
        form.compensation_amount
      ),

      currency: form.currency.toUpperCase(),

      subscription:
        form.gig_type === "MEMBERSHIP"
          ? Number(selectedSubscriptionId)
          : null,

      deliverables_list: formattedDeliverables,

      deliverables: formattedDeliverables
        .map(
          (item, index) =>
            `${index + 1}. ${item.title} (Quantity: ${item.quantity})${
              item.description
                ? ` - ${item.description}`
                : ""
            }`
        )
        .join("\n"),
    };
  };

  // ---------------------------------------------
  // Create New GIG
  // ---------------------------------------------

  const createGig = async () => {
    const payload = buildPayload();

    const response = await api.post(
      "/brand/gigs/",
      payload
    );

    const data = getResponseData(response);
    const gig = data?.gig ?? data;

    if (!gig?.id) {
      throw new Error(
        "GIG was submitted, but the API response did not contain a GIG ID. Please check My GIGs before trying again."
      );
    }

    return gig;
  };

  // ---------------------------------------------
  // Update Existing GIG
  // ---------------------------------------------

  const updateGig = async () => {
    const payload = buildPayload();

    const response = await api.patch(
      `/brand/gigs/${gigId}/`,
      payload
    );

    const data = getResponseData(response);

    return data?.gig ?? data?.data ?? data;
  };

  // ---------------------------------------------
  // Save Draft / Save Changes
  // ---------------------------------------------

  const handleSaveDraft = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setAction("draft");

      setError("");
      setSuccess("");

      if (isEditMode) {
        await updateGig();

        setSuccess(
          "Your GIG has been updated successfully."
        );
      } else {
        await createGig();

        setSuccess(
          "Your GIG draft has been saved successfully."
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
      setAction("");
    }
  };

  // ---------------------------------------------
  // Continue: Manual Payment or Submit for Review
  // ---------------------------------------------

  const handleContinue = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      document
        .getElementById("funding")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });

      return;
    }

    try {
      setSaving(true);
      setAction("continue");

      setError("");
      setSuccess("");

      const gig = isEditMode
        ? await updateGig()
        : await createGig();

      const targetGigId = isEditMode
        ? gigId
        : gig.id;

      // Individual GIG:
      // Redirect to Manual Payment page.
      // PaymentMethod.jsx creates the payment record.
      if (
        form.gig_type === "INDIVIDUAL" &&
        (!isEditMode || originalStatus === "DRAFT")
      ) {
        navigate(`/brand/gig-payments/${targetGigId}`);
        return;
      }

      // Membership GIG:
      // Submit directly for admin review using subscription quota.
      // Changes Required GIGs are also resubmitted for review.
      await api.post(
        `/brand/gigs/${targetGigId}/submit/`
      );

      navigate("/brand/gigs");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
      setAction("");
    }
  };

  // ---------------------------------------------
  // Loading Screen
  // ---------------------------------------------

  if (loadingGig) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-indigo-600">
          <LoaderCircle className="animate-spin" size={24} />

          <span className="font-medium">
            Loading GIG information...
          </span>
        </div>
      </div>
    );
  }

  // ---------------------------------------------
  // Main UI
  // ---------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
                <BriefcaseBusiness size={17} />
                Campaign Management
              </div>

              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                {isEditMode ? "Edit GIG" : "Create a New GIG"}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                {isEditMode
                  ? "Update your GIG information and submit it for review."
                  : "Create an opportunity and connect with talented students."}
              </p>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
              <p className="text-xs font-medium text-indigo-500">
                {isEditMode ? "GIG Editing" : "GIG Creation"}
              </p>

              <p className="mt-1 text-sm font-bold text-indigo-700">
                7 Sections
              </p>
            </div>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="mb-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-3">
          <div className="flex min-w-max gap-2">
            {sections.map((section, index) => {
              const Icon = section.icon;

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100">
                    {index + 1}
                  </span>

                  <Icon size={15} />

                  {section.label}
                </a>
              );
            })}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        <div className="space-y-6">

          {/* ===================================== */}
          {/* 1. BASIC INFORMATION */}
          {/* ===================================== */}

          <section
            id="basic"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={FileText}
              title="1. Basic Information"
              description="Give your GIG a clear title and introduce the opportunity."
            />

            <div className="grid gap-5 md:grid-cols-2">

              <div className="md:col-span-2">
                <Field label="GIG Title" required>
                  <input
                    className={inputClass}
                    placeholder="e.g. Campus Brand Ambassador"
                    maxLength={200}
                    value={form.title}
                    onChange={(e) =>
                      updateField("title", e.target.value)
                    }
                  />
                </Field>
              </div>

              <Field label="GIG Category" required>
                <select
                  className={inputClass}
                  value={form.category}
                  disabled={loadingCategories}
                  onChange={(e) =>
                    updateField("category", e.target.value)
                  }
                >
                  <option value="">
                    {loadingCategories
                      ? "Loading categories..."
                      : "Select category"}
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="md:col-span-2">
                <Field label="GIG Description" required>
                  <textarea
                    className={inputClass}
                    rows={5}
                    placeholder="Describe the opportunity, your campaign and what students will be doing..."
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                  />
                </Field>
              </div>

            </div>
          </section>

          {/* ===================================== */}
          {/* 2. REQUIREMENTS AND SKILLS */}
          {/* ===================================== */}

          <section
            id="requirements"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={ClipboardList}
              title="2. Requirements & Skills"
              description="Explain the qualifications and skills expected from students."
            />

            <Field
              label="Requirements & Skills"
              hint="Mention required skills, experience, responsibilities and eligibility criteria."
            >
              <textarea
                className={inputClass}
                rows={6}
                placeholder={`Example:
- Good communication skills
- Interest in digital marketing
- Ability to work with a team
- Active university student`}
                value={form.requirements}
                onChange={(e) =>
                  updateField("requirements", e.target.value)
                }
              />
            </Field>
          </section>

          {/* ===================================== */}
          {/* 3. WORK DETAILS */}
          {/* ===================================== */}

          <section
            id="work"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={MapPin}
              title="3. Work Details"
              description="Specify where the work will take place and how many students you need."
            />

            <div className="grid gap-5 md:grid-cols-2">

              <Field label="Work Mode" required>
                <select
                  className={inputClass}
                  value={form.work_mode}
                  onChange={(e) =>
                    updateField("work_mode", e.target.value)
                  }
                >
                  <option value="REMOTE">Remote</option>
                  <option value="ONSITE">On-site</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </Field>

              <Field label="Country" required>
                <input
                  className={inputClass}
                  value={form.country}
                  onChange={(e) =>
                    updateField("country", e.target.value)
                  }
                />
              </Field>

              <Field label="City">
                <input
                  className={inputClass}
                  placeholder="e.g. Dhaka"
                  value={form.city}
                  onChange={(e) =>
                    updateField("city", e.target.value)
                  }
                />
              </Field>

              <Field label="Area">
                <input
                  className={inputClass}
                  placeholder="e.g. Dhanmondi"
                  value={form.area}
                  onChange={(e) =>
                    updateField("area", e.target.value)
                  }
                />
              </Field>

              <Field label="Required Students" required>
                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  value={form.required_students}
                  onChange={(e) =>
                    updateField("required_students", e.target.value)
                  }
                />
              </Field>

              <Field
                label="Applicant Limit"
                hint="Must be equal to or greater than required students. Leave empty if not specified."
              >
                <input
                  type="number"
                  min={form.required_students || 1}
                  className={inputClass}
                  placeholder="e.g. 50"
                  value={form.applicant_limit}
                  onChange={(e) =>
                    updateField("applicant_limit", e.target.value)
                  }
                />
              </Field>

            </div>
          </section>

          {/* ===================================== */}
          {/* 4. COMPENSATION */}
          {/* ===================================== */}

          <section
            id="compensation"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={CircleDollarSign}
              title="4. Compensation & Payment"
              description="Set the compensation amount and explain the payment terms for students."
            />

            <div className="grid gap-5 md:grid-cols-2">

              <Field label="Compensation Type" required>
                <select
                  className={inputClass}
                  value={form.compensation_type}
                  onChange={(e) =>
                    updateField("compensation_type", e.target.value)
                  }
                >
                  <option value="PER_STUDENT">Per Student</option>
                  <option value="TOTAL_BUDGET">Total Budget</option>
                </select>
              </Field>

              <Field label="Compensation Amount (BDT)" required>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={inputClass}
                  placeholder="e.g. 5000"
                  value={form.compensation_amount}
                  onChange={(e) =>
                    updateField("compensation_amount", e.target.value)
                  }
                />
              </Field>

              <Field label="Currency" required>
                <select
                  className={inputClass}
                  value={form.currency}
                  onChange={(e) =>
                    updateField("currency", e.target.value)
                  }
                >
                  <option value="BDT">BDT (Bangladeshi Taka)</option>
                </select>
              </Field>

              <div className="md:col-span-2">
                <Field label="Payment Terms">
                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="Explain when and how students will receive payment..."
                    value={form.payment_terms}
                    onChange={(e) =>
                      updateField("payment_terms", e.target.value)
                    }
                  />
                </Field>
              </div>

            </div>

            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
              <p className="text-sm font-semibold text-indigo-800">
                Compensation information
              </p>

              <p className="mt-1 text-xs leading-5 text-indigo-700">
                {form.compensation_type === "PER_STUDENT"
                  ? "Per Student means the entered amount is the gross compensation for each selected student."
                  : "Total Budget means the entered amount is the total budget for this GIG."}
              </p>

              <p className="mt-2 text-xs text-indigo-700">
                Platform commission and student net earning are calculated by the backend.
              </p>
            </div>
          </section>

          {/* ===================================== */}
          {/* 5. TIMELINE */}
          {/* ===================================== */}

          <section
            id="timeline"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={CalendarDays}
              title="5. Timeline"
              description="Set the application deadline and work schedule."
            />

            <div className="grid gap-5 md:grid-cols-2">

              <Field label="Application Deadline" required>
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={form.application_deadline}
                  onChange={(e) =>
                    updateField("application_deadline", e.target.value)
                  }
                />
              </Field>

              <Field label="Work Start Date" required>
                <input
                  type="date"
                  className={inputClass}
                  value={form.work_start_date}
                  onChange={(e) =>
                    updateField("work_start_date", e.target.value)
                  }
                />
              </Field>

              <Field label="Submission Deadline" required>
                <input
                  type="date"
                  className={inputClass}
                  value={form.submission_deadline}
                  onChange={(e) =>
                    updateField("submission_deadline", e.target.value)
                  }
                />
              </Field>

            </div>
          </section>

          {/* ===================================== */}
          {/* 6. DELIVERABLES AND POLICIES */}
          {/* ===================================== */}

          <section
            id="deliverables"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={ClipboardList}
              title="6. Deliverables & Policies"
              description="Define what students need to submit and your working policies."
            />

            <div className="space-y-4">

              {deliverables.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-800">
                      Deliverable {index + 1}
                    </h3>

                    <button
                      type="button"
                      disabled={deliverables.length === 1}
                      onClick={() => removeDeliverable(index)}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Remove deliverable"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">

                    <div className="md:col-span-2">
                      <Field label="Deliverable Title" required>
                        <input
                          className={inputClass}
                          placeholder="e.g. Campaign Report"
                          value={item.title}
                          onChange={(e) =>
                            updateDeliverable(index, "title", e.target.value)
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Quantity" required>
                      <input
                        type="number"
                        min="1"
                        className={inputClass}
                        value={item.quantity}
                        onChange={(e) =>
                          updateDeliverable(index, "quantity", e.target.value)
                        }
                      />
                    </Field>

                    <div className="md:col-span-3">
                      <Field label="Description">
                        <textarea
                          className={inputClass}
                          rows={2}
                          placeholder="Describe what the student should submit..."
                          value={item.description}
                          onChange={(e) =>
                            updateDeliverable(
                              index,
                              "description",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                    </div>

                  </div>
                </div>
              ))}

            </div>

            <button
              type="button"
              onClick={addDeliverable}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-dashed border-indigo-300 px-4 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              <Plus size={17} />
              Add Another Deliverable
            </button>

            <div className="mt-7 grid gap-5">

              <Field label="Revision Policy">
                <textarea
                  className={inputClass}
                  rows={3}
                  placeholder="Explain how many revisions are allowed and how revision requests work..."
                  value={form.revision_policy}
                  onChange={(e) =>
                    updateField("revision_policy", e.target.value)
                  }
                />
              </Field>

              <Field label="Cancellation Rules">
                <textarea
                  className={inputClass}
                  rows={3}
                  placeholder="Explain the cancellation conditions for this GIG..."
                  value={form.cancellation_rules}
                  onChange={(e) =>
                    updateField("cancellation_rules", e.target.value)
                  }
                />
              </Field>

            </div>
          </section>

          {/* ===================================== */}
          {/* 7. FUNDING METHOD */}
          {/* ===================================== */}

          <section
            id="funding"
            className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
          >
            <SectionHeading
              icon={CreditCard}
              title="7. Choose Your Funding Method"
              description="Choose how you want to fund this GIG on ReachKet."
            />

            <div className="grid gap-4 md:grid-cols-2">

              {/* One-time GIG */}
              <button
                type="button"
                onClick={() => selectFundingMethod("INDIVIDUAL")}
                className={`relative rounded-2xl border-2 p-5 text-left transition ${
                  form.gig_type === "INDIVIDUAL"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 bg-white hover:border-indigo-300"
                }`}
              >
                {form.gig_type === "INDIVIDUAL" && (
                  <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <Check size={15} />
                  </span>
                )}

                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <CreditCard size={24} />
                </div>

                <h3 className="text-base font-bold text-gray-900">
                  Pay per GIG
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Pay separately for this GIG. You do not need an active membership package.
                </p>

                <div className="mt-4 space-y-2 text-xs text-gray-600">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    One-time GIG funding
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    No package subscription required
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    No membership GIG quota used
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-200 pt-4">
                  <span className="text-sm font-bold text-indigo-700">
                    One-time payment
                  </span>
                </div>
              </button>

              {/* Membership GIG */}
              <button
                type="button"
                onClick={() => selectFundingMethod("MEMBERSHIP")}
                className={`relative rounded-2xl border-2 p-5 text-left transition ${
                  form.gig_type === "MEMBERSHIP"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 bg-white hover:border-indigo-300"
                }`}
              >
                {form.gig_type === "MEMBERSHIP" && (
                  <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <Check size={15} />
                  </span>
                )}

                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                  <Package size={24} />
                </div>

                <h3 className="text-base font-bold text-gray-900">
                  Use a Package
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Use an active ReachKet subscription and its available GIG quota.
                </p>

                <div className="mt-4 space-y-2 text-xs text-gray-600">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    Use an existing active package
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    No separate GIG funding payment
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    Uses the selected package quota
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-200 pt-4">
                  <span className="text-sm font-bold text-purple-700">
                    Use subscription quota
                  </span>
                </div>
              </button>

            </div>

            {/* Individual Information */}
            {form.gig_type === "INDIVIDUAL" && (
              <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                <div className="flex items-start gap-3">
                  <CreditCard
                    size={20}
                    className="mt-0.5 text-indigo-600"
                  />

                  <div>
                    <h4 className="text-sm font-bold text-indigo-900">
                      One-time GIG funding
                    </h4>

                    <p className="mt-1 text-xs leading-5 text-indigo-800">
                      After creating this GIG, you will be redirected to the manual payment page. Submit your transaction details and payment proof for admin verification.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Membership Subscription Selection */}
            {form.gig_type === "MEMBERSHIP" && (
              <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50 p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-purple-900">
                    Select an Active Package
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-purple-800">
                    Choose which subscription will be used for this GIG. Only the selected package's quota will be consumed.
                  </p>
                </div>

                {loadingSubscriptions ? (
                  <div className="flex items-center gap-2 rounded-xl bg-white p-4 text-sm text-gray-600">
                    <LoaderCircle
                      size={18}
                      className="animate-spin text-purple-600"
                    />
                    Loading your subscriptions...
                  </div>
                ) : activeSubscriptions.length > 0 ? (
                  <div className="space-y-3">
                    {activeSubscriptions.map((subscription) => {
                      const remaining = getGigRemaining(subscription);

                      const isSelected =
                        String(selectedSubscriptionId) ===
                        String(subscription.id);

                      return (
                        <button
                          type="button"
                          key={subscription.id}
                          onClick={() => {
                            setSelectedSubscriptionId(
                              String(subscription.id)
                            );
                            setError("");
                          }}
                          className={`w-full rounded-xl border-2 bg-white p-4 text-left transition ${
                            isSelected
                              ? "border-purple-600 ring-2 ring-purple-100"
                              : "border-gray-200 hover:border-purple-300"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-gray-900">
                                  {subscription.package_name ||
                                    `Package #${subscription.package}`}
                                </h4>

                                <span className="rounded-full bg-green-100 px-2 py-1 text-[10px] font-bold text-green-700">
                                  ACTIVE
                                </span>
                              </div>

                              <p className="mt-1 text-xs text-gray-500">
                                Valid until{" "}
                                {formatDisplayDate(subscription.end_at)}
                              </p>
                            </div>

                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                isSelected
                                  ? "bg-purple-600 text-white"
                                  : "border border-gray-300 text-transparent"
                              }`}
                            >
                              <Check size={15} />
                            </span>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2">
                            <div className="rounded-lg bg-gray-50 p-3">
                              <p className="text-[10px] text-gray-500">
                                GIGs left
                              </p>
                              <p className="mt-1 text-lg font-bold text-gray-900">
                                {remaining}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3">
                              <p className="text-[10px] text-gray-500">
                                Applicants
                              </p>
                              <p className="mt-1 text-lg font-bold text-gray-900">
                                {Math.max(
                                  0,
                                  Number(subscription.applicant_limit ?? 0) -
                                    Number(subscription.applicants_used ?? 0)
                                )}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3">
                              <p className="text-[10px] text-gray-500">
                                Student selections
                              </p>
                              <p className="mt-1 text-lg font-bold text-gray-900">
                                {Math.max(
                                  0,
                                  Number(
                                    subscription.student_selection_limit ?? 0
                                  ) -
                                    Number(
                                      subscription.students_selected ?? 0
                                    )
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                            <span>
                              {Number(subscription.gigs_used ?? 0)} of{" "}
                              {Number(subscription.gig_limit ?? 0)} GIGs used
                            </span>

                            {subscription.end_at && (
                              <span>
                                Expires:{" "}
                                {formatDisplayDate(subscription.end_at)}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-purple-200 bg-white p-5 text-center">
                    <Package
                      size={30}
                      className="mx-auto text-purple-400"
                    />

                    <h4 className="mt-3 text-sm font-bold text-gray-900">
                      No Available Package
                    </h4>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      You do not have an active subscription with available GIG quota. Purchase a package to use the Membership option.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/packages")}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
                    >
                      Browse Packages
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}

                {selectedSubscription && (
                  <div className="mt-4 rounded-lg border border-purple-200 bg-white p-3">
                    <p className="text-xs font-semibold text-purple-800">
                      Selected package
                    </p>

                    <p className="mt-1 text-sm font-bold text-gray-900">
                      {selectedSubscription.package_name ||
                        `Package #${selectedSubscription.package}`}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {getGigRemaining(selectedSubscription)} GIG quota remaining.
                    </p>
                  </div>
                )}
              </div>
            )}

            {!loadingSubscriptions &&
              form.gig_type === "MEMBERSHIP" &&
              subscriptions.length === 0 && (
                <p className="mt-3 text-xs text-gray-500">
                  Subscription information could not be loaded. Please refresh the page and try again.
                </p>
              )}
          </section>

        </div>

        {/* ===================================== */}
        {/* FOOTER ACTIONS */}
        {/* ===================================== */}

        <div className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

            <div>
              <h3 className="font-bold text-gray-900">
                {isEditMode
                  ? "Ready to update your GIG?"
                  : "Ready to create your GIG?"}
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Review your information before continuing. Required fields must be completed.
              </p>

              <p className="mt-2 text-xs font-semibold text-indigo-600">
                Funding:{" "}
                {form.gig_type === "INDIVIDUAL"
                  ? "Pay per GIG"
                  : selectedSubscription
                    ? `Package: ${
                        selectedSubscription.package_name ||
                        `#${selectedSubscription.package}`
                      }`
                    : "Package not selected"}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <button
                type="button"
                disabled={
                  saving ||
                  loadingCategories ||
                  loadingGig ||
                  (form.gig_type === "MEMBERSHIP" &&
                    loadingSubscriptions)
                }
                onClick={handleSaveDraft}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && action === "draft" && (
                  <LoaderCircle className="animate-spin" size={17} />
                )}

                {isEditMode ? "Save Changes" : "Save as Draft"}
              </button>

              <button
                type="button"
                disabled={
                  saving ||
                  loadingCategories ||
                  loadingGig ||
                  (form.gig_type === "MEMBERSHIP" &&
                    loadingSubscriptions)
                }
                onClick={handleContinue}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && action === "continue" ? (
                  <LoaderCircle className="animate-spin" size={17} />
                ) : (
                  <ArrowRight size={17} />
                )}

                {form.gig_type === "INDIVIDUAL"
                  ? "Continue to Payment"
                  : "Submit for Review"}
              </button>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
