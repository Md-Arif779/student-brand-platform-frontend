
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

export default function BrandDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await api.get("/brand/profile/");
        setProfile(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load brand dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        Loading dashboard...
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="text-red-600">
          {error || "Brand profile not found."}
        </p>
      </main>
    );
  }

  const sections = [
    {
      title: "Company Profile",
      description: "View and update your company information.",
      link: "/brand/profile",
      action: "View Profile",
    },
    {
      title: "Subscription & Packages",
      description: "Explore packages and manage your subscription.",
      link: "/brand/subscription",
      action: "View Packages",
    },
    {
      title: "My GIGs",
      description: "Create and manage your student campaigns.",
      link: "/brand/gigs",
      action: "Manage GIGs",
    },
    {
      title: "Applications",
      description: "Review applicants and manage selected students.",
      link: "/brand/applications",
      action: "View Applications",
    },
  ];

  const summaryItems = [
    {
      label: "Company Profile",
      value: "Manage your company",
      color: "text-blue-700",
    },
    {
      label: "Subscription",
      value: "Not connected",
      color: "text-gray-500",
    },
    {
      label: "Active GIGs",
      value: "Not available",
      color: "text-gray-500",
    },
    {
      label: "Applications",
      value: "Not available",
      color: "text-gray-500",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
            Brand Portal
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Welcome, {profile.company_name}
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your company profile, campaigns and student collaborations.
          </p>
        </header>

        <section className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {summaryItems.map((item) => (
            <article
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {item.label}
              </p>

              <p className={`mt-3 text-xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </article>
          ))}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Manage Your Brand
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {sections.map((section) => (
              <article
                key={section.title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <h3 className="text-lg font-semibold text-gray-900">
                  {section.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {section.description}
                </p>

                <Link
                  to={section.link}
                  className="mt-5 inline-flex font-semibold text-blue-700 hover:text-blue-900"
                >
                  {section.action} →
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
