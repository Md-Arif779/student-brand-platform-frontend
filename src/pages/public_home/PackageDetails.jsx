
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  BriefcaseBusiness,
  Users,
  GraduationCap,
  Megaphone,
  HardDrive,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import api from "../../api/axios";

function PackageDetails() {
  const { id } = useParams();
  const location = useLocation();

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const role = String(
    user?.role ?? user?.user_type ?? user?.account_type ?? ""
  ).toUpperCase();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // FETCH PACKAGE DETAILS
  // --------------------------------------------------

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/packages/${id}/`);

        setPkg(response.data?.data || null);
      } catch (err) {
        console.error("Package details error:", err);

        setError(
          err.response?.status === 404
            ? "This package is unavailable."
            : "Unable to load package details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id]);

  // --------------------------------------------------
  // FORMATTERS
  // --------------------------------------------------

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  const formatCycle = (cycle) => {
    const value = String(cycle || "MONTHLY").toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const displayQuota = (value) =>
    value === null || value === undefined || value === ""
      ? "Unlimited"
      : typeof value === "number"
        ? value.toLocaleString("en-BD")
        : value;

  // --------------------------------------------------
  // PACKAGE QUOTAS
  // --------------------------------------------------

  const quotas = pkg
    ? [
        {
          label: "GIG Limit",
          value: pkg.gig_limit,
          icon: BriefcaseBusiness,
        },
        {
          label: "Applicant Limit",
          value: pkg.applicant_limit,
          icon: Users,
        },
        {
          label: "Student Selection Limit",
          value: pkg.student_selection_limit,
          icon: GraduationCap,
        },
        {
          label: "Campaign Limit",
          value: pkg.campaign_limit,
          icon: Megaphone,
        },
        {
          label: "Storage Limit",
          value: pkg.storage_limit_mb
            ? `${Number(pkg.storage_limit_mb).toLocaleString("en-BD")} MB`
            : "Not specified",
          icon: HardDrive,
        },
      ]
    : [];

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#5B4BDB]" />
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

  if (error || !pkg) {
    return (
      <section className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center">
        <Crown size={42} className="text-[#6551D8]" />

        <h2 className="mt-5 text-2xl font-black text-[#25223F]">
          Package Not Available
        </h2>

        <p className="mt-2 text-sm text-[#85839D]">
          {error || "This package could not be found."}
        </p>

        <Link
          to="/"
          className="mt-6 rounded-xl bg-[#5B4BDB] px-6 py-3 text-sm font-bold text-white"
        >
          Back to Home
        </Link>
      </section>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <section className="min-h-screen bg-[#F7F7FF] px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-5xl">

        {/* BACK */}

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#6551D8] hover:text-[#4033B8]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="overflow-hidden rounded-[30px] border border-[#E9E7F5] bg-white shadow-xl shadow-[#30256F]/5">

          {/* PACKAGE HEADER */}

          <div className="bg-gradient-to-r from-[#5142C8] via-[#6D5CE7] to-[#2399F2] px-7 py-10 text-white sm:px-12 sm:py-14">

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <Crown size={28} />
            </div>

            <span className="mt-7 inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-bold">
              {formatCycle(pkg.billing_cycle)} Subscription
            </span>

            <h1 className="mt-5 text-3xl font-black sm:text-5xl">
              {pkg.name}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              {pkg.description ||
                "A subscription plan designed to support your brand growth."}
            </p>
          </div>

          <div className="grid gap-10 p-7 sm:p-12 lg:grid-cols-[1fr_340px]">

            {/* PACKAGE INFORMATION */}

            <div>
              <h2 className="text-xl font-black text-[#25223F]">
                What's Included
              </h2>

              <p className="mt-2 text-sm text-[#85839D]">
                Usage limits and resources available in this package.
              </p>

              <div className="mt-7 space-y-4">
                {quotas.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-[#EEEAF8] bg-[#FBFAFF] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEE9FF] text-[#6551D8]">
                          <Icon size={19} />
                        </div>

                        <span className="text-sm font-semibold text-[#55516E]">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-sm font-extrabold text-[#25223F]">
                        {displayQuota(item.value)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* ADDITIONAL FEATURES */}

              {pkg.features &&
                Object.keys(pkg.features).length > 0 && (
                  <div className="mt-8">
                    <h3 className="mb-4 font-black text-[#25223F]">
                      Additional Features
                    </h3>

                    <div className="space-y-3">
                      {Object.entries(pkg.features).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center gap-3"
                        >
                          <CheckCircle2
                            size={18}
                            className="shrink-0 text-[#6551D8]"
                          />

                          <span className="text-sm capitalize text-[#55516E]">
                            {key.replaceAll("_", " ")}: {String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* PACKAGE PRICE & ACTION */}

            <aside className="h-fit rounded-3xl border border-[#E8E3FF] bg-[#F9F8FF] p-6">

              <p className="text-sm font-bold text-[#85839D]">
                Package Price
              </p>

              <div className="mt-3 text-4xl font-black text-[#25223F]">
                {formatPrice(pkg.price)}
              </div>

              <p className="mt-2 text-sm text-[#85839D]">
                per {formatCycle(pkg.billing_cycle).toLowerCase()} billing cycle
              </p>

              <div className="my-6 border-t border-[#E8E3FF]" />

              <div className="flex items-center gap-2 text-sm font-semibold text-[#55516E]">
                <CheckCircle2 size={17} className="text-[#6551D8]" />
                Package benefits included
              </div>

              <p className="mt-4 text-xs leading-6 text-[#85839D]">
                Explore the package benefits and choose the right plan for your brand.
              </p>

              {/* GUEST */}

              {!isAuthenticated && (
                <div className="mt-7 space-y-3">
                  <p className="text-sm font-semibold text-[#55516E]">
                    Sign in with your Brand account to continue.
                  </p>

                  <Link
                    to="/login"
                    state={{ from: location.pathname }}
                    className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-5 py-4 text-sm font-extrabold text-white"
                  >
                    Login to Continue
                  </Link>

                  <Link
                    to="/signup/brand"
                    state={{ from: location.pathname }}
                    className="flex w-full items-center justify-center rounded-xl border border-[#DCD5FF] bg-white px-5 py-4 text-sm font-extrabold text-[#6551D8]"
                  >
                    Create Brand Account
                  </Link>
                </div>
              )}

              {/* STUDENT */}

              {isAuthenticated && role === "STUDENT" && (
                <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <GraduationCap
                    className="text-amber-600"
                    size={25}
                  />

                  <h3 className="mt-3 font-extrabold text-amber-900">
                    Brand Account Required
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-amber-800">
                    Subscription packages are exclusively available to Brand accounts.
                  </p>

                  <Link
                    to="/signup/brand"
                    className="mt-4 flex w-full items-center justify-center rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white"
                  >
                    Create Brand Account
                  </Link>
                </div>
              )}

              {/* ADMIN */}

              {(role === "ADMIN" || role === "SUPERUSER") && (
                <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                  <ShieldCheck
                    size={25}
                    className="text-blue-600"
                  />

                  <h3 className="mt-3 font-extrabold text-blue-900">
                    Admin View
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-blue-800">
                    You can view this package. Package purchasing is restricted to Brand accounts.
                  </p>
                </div>
              )}

              {/* BRAND */}

              {isAuthenticated && role === "BRAND" && (
                <Link
                  to={`/brand/packages/checkout/${pkg.id}`}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#5B4BDB]/20 transition hover:-translate-y-0.5"
                >
                  Continue to Checkout
                </Link>
              )}

              {/* OTHER ROLES */}

              {isAuthenticated &&
                role !== "BRAND" &&
                role !== "STUDENT" &&
                role !== "ADMIN" &&
                role !== "SUPERUSER" && (
                  <p className="mt-6 text-sm text-[#85839D]">
                    This package is available only for Brand accounts.
                  </p>
                )}

            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PackageDetails;
