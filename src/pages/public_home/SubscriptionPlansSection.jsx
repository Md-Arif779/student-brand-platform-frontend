
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  Crown,
  HardDrive,
  BriefcaseBusiness,
  Users,
  GraduationCap,
  Megaphone,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import api from "../../api/axios";

function SubscriptionPlansSection() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/packages/");

      const data = response.data?.data ?? response.data;

      const packageList = Array.isArray(data)
        ? data
        : data?.results || data?.packages || [];

      setPackages(packageList.filter((item) => item.is_active));
    } catch (err) {
      console.error("Package fetch error:", err);
      setError("Unable to load subscription plans right now.");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  const formatCycle = (cycle) => {
    const value = String(cycle || "MONTHLY").toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const quotaValue = (value) =>
    value === null || value === undefined || value === ""
      ? "Unlimited"
      : Number(value).toLocaleString("en-BD");

  const quotaItems = (pkg) => [
    {
      icon: BriefcaseBusiness,
      label: "GIGs",
      value: quotaValue(pkg.gig_limit),
    },
    {
      icon: Users,
      label: "Applicants",
      value: quotaValue(pkg.applicant_limit),
    },
    {
      icon: GraduationCap,
      label: "Student Selection",
      value: quotaValue(pkg.student_selection_limit),
    },
    {
      icon: Megaphone,
      label: "Campaigns",
      value: quotaValue(pkg.campaign_limit),
    },
    {
      icon: HardDrive,
      label: "Storage",
      value: pkg.storage_limit_mb
        ? `${Number(pkg.storage_limit_mb).toLocaleString("en-BD")} MB`
        : "Not specified",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#F7F7FF] py-20 sm:py-24 lg:py-28">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#DDD8FF]/50 blur-[110px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#D9ECFF]/60 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDD9FF] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.13em] text-[#6551D8] shadow-sm">
            <Sparkles size={15} />
            Brand Subscription Plans
          </div>

          <h2 className="text-3xl font-black leading-tight tracking-tight text-[#17152F] sm:text-4xl lg:text-5xl">
            Choose the Right Plan
            <span className="mt-2 block bg-gradient-to-r from-[#5B4BDB] via-[#7865F5] to-[#2399F2] bg-clip-text text-transparent">
              Grow Your Brand with ReachKet.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#77758F] sm:text-lg">
            Choose a subscription plan that fits your business needs.
            Manage campaigns, connect with students and grow your brand.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-3xl border border-[#EAE8F5] bg-white p-7"
              >
                <div className="h-6 w-32 rounded bg-[#EAE8F5]" />
                <div className="mt-5 h-10 w-40 rounded bg-[#EAE8F5]" />

                <div className="mt-8 space-y-4">
                  {[1, 2, 3, 4, 5].map((line) => (
                    <div
                      key={line}
                      className="h-4 rounded bg-[#F0EFF8]"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-white px-6 py-12 text-center">
            <p className="font-semibold text-[#4B4963]">{error}</p>

            <button
              onClick={fetchPackages}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B4BDB] px-6 py-3 text-sm font-bold text-white"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* No Packages */}
        {!loading && !error && packages.length === 0 && (
          <div className="rounded-3xl border border-[#EAE8F5] bg-white px-6 py-14 text-center">
            <Crown size={34} className="mx-auto text-[#6551D8]" />

            <h3 className="mt-4 text-xl font-black text-[#17152F]">
              Subscription Plans Coming Soon
            </h3>

            <p className="mt-2 text-sm text-[#85839D]">
              Our subscription plans will be available here shortly.
            </p>
          </div>
        )}

        {/* All Active Packages */}
        {!loading && !error && packages.length > 0 && (
          <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, index) => (
              <article
                key={pkg.id}
                className={`relative flex flex-col rounded-[28px] border bg-white p-7 shadow-[0_12px_40px_-20px_rgba(65,55,145,0.18)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_25px_55px_-20px_rgba(91,75,219,0.22)] ${
                  index === 1
                    ? "border-[#8B7CF6] ring-2 ring-[#8B7CF6]/15"
                    : "border-[#E9E7F5]"
                }`}
              >
                {/* Popular Label */}
                {index === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Popular Choice
                  </div>
                )}

                {/* Package Header */}
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEE9FF] text-[#6551D8]">
                    {index === 0 ? (
                      <BriefcaseBusiness size={23} />
                    ) : index === 1 ? (
                      <Crown size={23} />
                    ) : (
                      <Sparkles size={23} />
                    )}
                  </div>

                  <span className="rounded-full bg-[#F3F1FF] px-3 py-1.5 text-xs font-bold text-[#6551D8]">
                    {formatCycle(pkg.billing_cycle)}
                  </span>
                </div>

                {/* Package Name */}
                <h3 className="mt-6 text-2xl font-black text-[#25223F]">
                  {pkg.name}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-[#85839D]">
                  {pkg.description ||
                    "A flexible plan to support your brand growth."}
                </p>

                {/* Price */}
                <div className="mt-6 border-b border-[#F0EFF8] pb-6">
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black tracking-tight text-[#25223F]">
                      {formatPrice(pkg.price)}
                    </span>

                    <span className="pb-1 text-sm font-medium text-[#9996B4]">
                      / {formatCycle(pkg.billing_cycle)}
                    </span>
                  </div>
                </div>

                {/* Package Features */}
                <div className="flex-1 space-y-4 py-6">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#77758F]">
                    Package Includes
                  </p>

                  {quotaItems(pkg).map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-sm text-[#77758F]">
                          <Icon size={16} className="text-[#6551D8]" />
                          {item.label}
                        </div>

                        <span className="text-sm font-bold text-[#37334F]">
                          {item.value}
                        </span>
                      </div>
                    );
                  })}

                  {Array.isArray(pkg.features) &&
                    pkg.features.length > 0 && (
                      <div className="border-t border-[#F0EFF8] pt-4">
                        <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#77758F]">
                          Additional Features
                        </p>

                        <div className="space-y-2">
                          {pkg.features.map((feature, featureIndex) => (
                            <div
                              key={featureIndex}
                              className="flex items-start gap-2 text-sm text-[#77758F]"
                            >
                              <CheckCircle2
                                size={16}
                                className="mt-0.5 shrink-0 text-[#6551D8]"
                              />
                              <span>
                                {typeof feature === "string"
                                  ? feature
                                  : feature.name || feature.title || ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>

                {/* Details Button */}
                <Link
                  to={`/packages/${pkg.id}`}
                  className="group mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#5B4BDB]/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  View Package Details

                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SubscriptionPlansSection;
