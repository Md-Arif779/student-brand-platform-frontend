
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";

function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [existingSubscription, setExistingSubscription] = useState(null);

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/packages/${id}/`);

        setPkg(response.data?.data ?? response.data);
      } catch (err) {
        console.error("Checkout package error:", err);

        setError(
          err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to load package information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id]);

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  const formatCycle = (cycle) => {
    const value = String(cycle || "MONTHLY").toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const handleContinue = async () => {
    try {
      setProcessing(true);
      setError("");
      setExistingSubscription(null);

      const response = await api.post(
        "/packages/brand/subscriptions/",
        {
          package: Number(id),
        }
      );

      const subscription = response.data?.data;

      if (!subscription?.id) {
        throw new Error("Subscription information is unavailable.");
      }

      // New or existing same-package pending subscription.
      navigate(`/brand/payments/${subscription.id}`, {
        state: {
          subscription,
          package: pkg,
        },
      });

    } catch (err) {
      console.error("Subscription checkout error:", err);

      const responseData = err.response?.data;
      const code = responseData?.code;

      if (
        code === "PENDING_OTHER_PACKAGE" ||
        code === "ACTIVE_SUBSCRIPTION_EXISTS"
      ) {
        setExistingSubscription(
          responseData?.data?.existing_subscription || null
        );

        setError(
          responseData?.message ||
          "An existing subscription prevents this purchase."
        );
      } else {
        setError(
          responseData?.message ||
          responseData?.detail ||
          err.message ||
          "Unable to continue. Please try again."
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#5B4BDB]" />
      </div>
    );
  }

  if (error && !pkg) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center">
        <h2 className="text-2xl font-black text-[#25223F]">
          Checkout Unavailable
        </h2>

        <p className="mt-3 text-sm text-[#85839D]">
          {error}
        </p>

        <Link
          to="/"
          className="mt-6 rounded-xl bg-[#5B4BDB] px-6 py-3 text-sm font-bold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#F7F7FF] px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-4xl">

        <Link
          to={`/packages/${id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#6551D8]"
        >
          <ArrowLeft size={17} />
          Back to Package
        </Link>

        <div className="overflow-hidden rounded-[28px] border border-[#E9E7F5] bg-white shadow-xl shadow-[#30256F]/5">

          <div className="bg-gradient-to-r from-[#5142C8] to-[#7865F5] px-7 py-9 text-white sm:px-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
              <Crown size={25} />
            </div>

            <h1 className="mt-5 text-3xl font-black">
              Review Your Package
            </h1>

            <p className="mt-2 text-sm text-white/80">
              Confirm your subscription details before proceeding.
            </p>
          </div>

          <div className="p-7 sm:p-10">

            <div className="rounded-2xl border border-[#E9E7F5] bg-[#FBFAFF] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#85839D]">
                    Selected Package
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-[#25223F]">
                    {pkg?.name}
                  </h2>

                  <p className="mt-2 text-sm text-[#85839D]">
                    {formatCycle(pkg?.billing_cycle)} subscription
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEE9FF] text-[#6551D8]">
                  <Crown size={24} />
                </div>
              </div>

              {pkg?.description && (
                <p className="mt-5 border-t border-[#E9E7F5] pt-5 text-sm leading-7 text-[#77738E]">
                  {pkg.description}
                </p>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-[#E9E7F5] p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-[#77738E]">
                  Subscription Price
                </span>

                <span className="text-2xl font-black text-[#25223F]">
                  {formatPrice(pkg?.price)}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#EEEAF8] pt-4">
                <span className="text-sm font-semibold text-[#77738E]">
                  Billing Cycle
                </span>

                <span className="text-sm font-bold text-[#25223F]">
                  {formatCycle(pkg?.billing_cycle)}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#EEEAF8] pt-4">
                <span className="text-sm font-semibold text-[#77738E]">
                  Total Payable
                </span>

                <span className="text-2xl font-black text-[#6551D8]">
                  {formatPrice(pkg?.price)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#F2F0FF] p-5">
              <ShieldCheck
                size={22}
                className="shrink-0 text-[#6551D8]"
              />

              <div>
                <h3 className="text-sm font-extrabold text-[#39316F]">
                  Secure Manual Payment
                </h3>

                <p className="mt-1 text-xs leading-6 text-[#7770A8]">
                  Your subscription will remain pending until payment is
                  submitted and verified by ReachKet Admin.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-3 text-sm text-red-700">
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>

                {existingSubscription && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-white p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Existing Subscription
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-gray-900">
                      {existingSubscription.package_name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-600">
                      Subscription ID: #{existingSubscription.id}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      Status: {existingSubscription.status}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      Price: {formatPrice(existingSubscription.package_price)}
                    </p>

                    <Link
                      to={`/packages/${existingSubscription.package}`}
                      className="mt-4 inline-flex text-sm font-bold text-[#6551D8] hover:underline"
                    >
                      View Existing Package
                    </Link>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleContinue}
              disabled={processing}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#5B4BDB]/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processing ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={19} />
                  Continue to Payment
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs text-[#85839D]">
              You will review payment instructions on the next page.
            </p>

          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
