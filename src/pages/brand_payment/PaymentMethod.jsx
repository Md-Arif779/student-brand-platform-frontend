
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  Smartphone,
  Building2,
  Upload,
  Loader2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Globe,
  Wallet,
  Clock,
} from "lucide-react";
import api from "../../api/axios";

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const getData = (response) =>
  response.data?.data ?? response.data;

const getErrorMessage = (err, fallback) => {
  const data = err.response?.data;

  if (data?.message) return data.message;
  if (data?.detail) return data.detail;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat()[0];
    if (typeof firstError === "string") return firstError;
  }

  return fallback;
};

export default function PaymentMethod() {
  const { id } = useParams();
  const location = useLocation();

  // URL: /brand/gig-payments/:id হলে GIG payment flow
  const isGigPayment = location.pathname.startsWith(
    "/brand/gig-payments/"
  );

  const backPath = isGigPayment ? "/brand/gigs" : "/packages/";

  const [method, setMethod] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [payment, setPayment] = useState(null);

  const [selectedAccount, setSelectedAccount] = useState("");
  const [senderAccount, setSenderAccount] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [proof, setProof] = useState(null);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initializeManualPayment = async () => {
    if (initialized || loading) return;

    try {
      setLoading(true);
      setError("");

      const paymentEndpoint = isGigPayment
        ? `/payments/manual/gig-funding/${id}/`
        : `/payments/manual/membership/${id}/`;

      const [accountResponse, paymentResponse] = await Promise.all([
        api.get("/payments/manual/accounts/"),
        api.post(paymentEndpoint),
      ]);

      const accountData = getData(accountResponse);
      const paymentData = getData(paymentResponse);

      const accountList = Array.isArray(accountData)
        ? accountData
        : accountData?.results || accountData?.accounts || [];

      setAccounts(accountList);
      setPayment(paymentData);

      if (accountList.length > 0) {
        setSelectedAccount(String(accountList[0].id));
      }

      setInitialized(true);
    } catch (err) {
      console.error("Manual payment initialization error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to initialize manual payment. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMethodSelect = async (selectedMethod) => {
    setError("");
    setSuccess("");

    if (selectedMethod === "ONLINE") return;

    setMethod("MANUAL");
    await initializeManualPayment();
  };

  const amount = Number(payment?.amount || 0);

  const selectedPaymentAccount = accounts.find(
    (account) => String(account.id) === String(selectedAccount)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!payment?.id) {
      setError("Payment information is not available.");
      return;
    }

    if (!selectedAccount) {
      setError("Please select a payment account.");
      return;
    }

    if (!senderAccount.trim()) {
      setError("Please enter your sender account number.");
      return;
    }

    if (!transactionId.trim()) {
      setError("Please enter your transaction ID.");
      return;
    }

    if (!proof) {
      setError("Please upload your payment proof.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      // এখানে Payment ID পাঠাতে হবে, GIG ID নয়।
      formData.append("payment_id", payment.id);
      formData.append("payment_account_id", selectedAccount);
      formData.append("sender_account_number", senderAccount.trim());
      formData.append("manual_transaction_id", transactionId.trim());
      formData.append("submitted_amount", amount);
      formData.append("payment_proof", proof);

      await api.post("/payments/manual/submit/", formData);

      setSubmitted(true);

      setSuccess(
        "Your payment information has been submitted successfully. It is now waiting for admin verification."
      );
    } catch (err) {
      console.error("Payment submission error:", err);

      setError(
        getErrorMessage(
          err,
          "Payment submission failed. Please check your information."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7FF] px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-5xl space-y-7">

        <Link
          to={backPath}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#6551D8] hover:text-[#4938C2]"
        >
          <ArrowLeft size={17} />
          {isGigPayment ? "Back to GIGs" : "Back to Packages"}
        </Link>

        <div>
          <h1 className="text-3xl font-black text-[#25223F]">
            {isGigPayment
              ? "Complete Your GIG Payment"
              : "Complete Your Payment"}
          </h1>

          <p className="mt-2 text-sm text-[#85839D]">
            {isGigPayment
              ? "Submit your GIG funding payment information for admin verification."
              : "Choose your preferred payment method to continue."}
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && !submitted && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={20} className="shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* PAYMENT METHOD SELECTION */}

        {!submitted && (
          <div className="rounded-2xl border border-[#E9E7F5] bg-white p-6 shadow-sm sm:p-8">

            <div>
              <h2 className="text-xl font-black text-[#25223F]">
                Select Payment Method
              </h2>

              <p className="mt-2 text-sm text-[#85839D]">
                {isGigPayment
                  ? "Choose how you want to pay for your GIG."
                  : "Choose how you want to pay for your subscription."}
              </p>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">

              {/* ONLINE PAYMENT */}

              <button
                type="button"
                disabled
                className="relative cursor-not-allowed rounded-2xl border border-gray-200 bg-gray-50 p-6 text-left opacity-75"
              >
                <span className="absolute right-4 top-4 rounded-full bg-gray-200 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-gray-600">
                  Coming Soon
                </span>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm">
                  <Globe size={25} />
                </div>

                <h3 className="mt-5 text-lg font-black text-[#25223F]">
                  Online Payment
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#85839D]">
                  Pay instantly using supported online payment gateways.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {["SSLCommerz", "Card", "Mobile Banking"].map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-500"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </button>

              {/* MANUAL PAYMENT */}

              <button
                type="button"
                onClick={() => handleMethodSelect("MANUAL")}
                className={`relative rounded-2xl border-2 p-6 text-left transition ${
                  method === "MANUAL"
                    ? "border-[#6551D8] bg-[#F5F2FF] shadow-md shadow-[#6551D8]/10"
                    : "border-[#E9E7F5] bg-white hover:border-[#B7ADF2] hover:bg-[#FBFAFF]"
                }`}
              >
                <span className="absolute right-4 top-4 rounded-full bg-green-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-green-700">
                  Available
                </span>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEE9FF] text-[#6551D8]">
                  <Wallet size={25} />
                </div>

                <h3 className="mt-5 text-lg font-black text-[#25223F]">
                  Manual Payment
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#85839D]">
                  Send payment manually and submit your transaction details
                  for verification.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {["bKash", "Nagad", "Bank Transfer"].map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#E9E7F5] bg-white px-3 py-1.5 text-xs font-bold text-[#6551D8]"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#6551D8]">
                  {method === "MANUAL" ? (
                    <>
                      <CheckCircle2 size={17} />
                      Selected
                    </>
                  ) : (
                    <>
                      <span>Select this method</span>
                      <ArrowLeft size={15} className="rotate-180" />
                    </>
                  )}
                </div>
              </button>
            </div>
          </div>
        )}

        {/* MANUAL PAYMENT */}

        {method === "MANUAL" && !submitted && (
          <>
            {loading ? (
              <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#E9E7F5] bg-white">
                <div className="text-center">
                  <Loader2
                    size={34}
                    className="mx-auto animate-spin text-[#6551D8]"
                  />
                  <p className="mt-3 text-sm font-semibold text-gray-500">
                    Preparing your payment...
                  </p>
                </div>
              </div>
            ) : initialized ? (
              <div className="grid gap-6 lg:grid-cols-3">

                <div className="space-y-6 lg:col-span-2">

                  {/* PAYMENT ACCOUNTS */}

                  <div className="rounded-2xl border border-[#E9E7F5] bg-white p-6 sm:p-8">

                    <h2 className="text-lg font-black text-[#25223F]">
                      Select Payment Account
                    </h2>

                    <p className="mt-1 text-sm text-[#85839D]">
                      Choose an account and send the payment to that number.
                    </p>

                    {accounts.length === 0 ? (
                      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
                        <div className="flex items-start gap-3 text-amber-800">
                          <AlertCircle size={21} className="shrink-0" />
                          <div>
                            <p className="font-bold">
                              No active payment accounts available
                            </p>
                            <p className="mt-1 text-sm leading-6">
                              ReachKet Admin has not configured an active
                              payment account yet. Please contact support.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-3">
                        {accounts.map((account) => {
                          const selected =
                            String(selectedAccount) === String(account.id);

                          const provider =
                            account.provider?.toUpperCase() || "";

                          const Icon = provider.includes("BANK")
                            ? Building2
                            : provider.includes("BKASH") ||
                              provider.includes("NAGAD") ||
                              provider.includes("ROCKET")
                            ? Smartphone
                            : CreditCard;

                          return (
                            <button
                              key={account.id}
                              type="button"
                              onClick={() =>
                                setSelectedAccount(String(account.id))
                              }
                              className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition ${
                                selected
                                  ? "border-[#6551D8] bg-[#F5F2FF]"
                                  : "border-gray-200 hover:border-[#B7ADF2]"
                              }`}
                            >
                              <div className="rounded-xl bg-white p-3 text-[#6551D8]">
                                <Icon size={23} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-3">
                                  <h3 className="font-bold text-[#25223F]">
                                    {account.provider}
                                  </h3>

                                  <span
                                    className={`h-4 w-4 rounded-full border-2 ${
                                      selected
                                        ? "border-[#6551D8] bg-[#6551D8] ring-2 ring-[#E5DFFF]"
                                        : "border-gray-300"
                                    }`}
                                  />
                                </div>

                                <p className="mt-1 text-sm text-gray-600">
                                  {account.account_name}
                                </p>

                                <p className="mt-1 break-all text-base font-black text-[#25223F]">
                                  {account.account_number}
                                </p>

                                {account.bank_name && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    {account.bank_name}
                                    {account.branch_name
                                      ? ` · ${account.branch_name}`
                                      : ""}
                                  </p>
                                )}

                                {account.instructions && (
                                  <p className="mt-2 whitespace-pre-line text-xs leading-5 text-gray-500">
                                    {account.instructions}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* TRANSACTION FORM */}

                  <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl border border-[#E9E7F5] bg-white p-6 sm:p-8"
                  >
                    <h2 className="text-lg font-black text-[#25223F]">
                      Transaction Information
                    </h2>

                    <p className="mt-1 text-sm text-[#85839D]">
                      Enter the details after completing your manual payment.
                    </p>

                    <div className="mt-6 space-y-5">

                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Sender Account Number *
                        </label>

                        <input
                          type="text"
                          value={senderAccount}
                          onChange={(e) => setSenderAccount(e.target.value)}
                          placeholder="Enter the account number you paid from"
                          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#6551D8] focus:ring-2 focus:ring-[#6551D8]/10"
                          required
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Transaction ID *
                        </label>

                        <input
                          type="text"
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value)}
                          placeholder="Enter your transaction ID"
                          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#6551D8] focus:ring-2 focus:ring-[#6551D8]/10"
                          required
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Payment Proof *
                        </label>

                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-7 text-center transition hover:border-[#6551D8] hover:bg-[#F8F6FF]">
                          <Upload size={30} className="text-[#6551D8]" />

                          <span className="mt-3 text-sm font-bold text-gray-700">
                            {proof
                              ? proof.name
                              : "Upload payment screenshot or PDF"}
                          </span>

                          <span className="mt-1 text-xs text-gray-500">
                            JPG, JPEG, PNG, WEBP or PDF · Maximum 5 MB
                          </span>

                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];

                              if (!file) return;

                              const allowedTypes = [
                                "image/jpeg",
                                "image/png",
                                "image/webp",
                                "application/pdf",
                              ];

                              if (!allowedTypes.includes(file.type)) {
                                setError(
                                  "Please select a JPG, PNG, WEBP or PDF file."
                                );
                                setProof(null);
                                e.target.value = "";
                                return;
                              }

                              if (file.size > 5 * 1024 * 1024) {
                                setError("File size must not exceed 5 MB.");
                                setProof(null);
                                e.target.value = "";
                                return;
                              }

                              setError("");
                              setProof(file);
                            }}
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={
                          submitting ||
                          accounts.length === 0 ||
                          !payment?.id
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-5 py-4 font-extrabold text-white shadow-lg shadow-[#5B4BDB]/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={19} className="animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={19} />
                            Submit Payment for Verification
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* PAYMENT SUMMARY */}

                <div className="h-fit rounded-2xl border border-[#E9E7F5] bg-white p-6">

                  <h2 className="text-lg font-black text-[#25223F]">
                    Payment Summary
                  </h2>

                  <div className="mt-5 space-y-4">

                    <div>
                      <p className="text-xs text-gray-500">Payment ID</p>
                      <p className="mt-1 font-bold text-[#25223F]">
                        #{payment?.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Payment Type</p>
                      <p className="mt-1 font-semibold text-[#25223F]">
                        {isGigPayment ? "GIG Funding" : "Package Subscription"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        {isGigPayment ? "GIG ID" : "Subscription ID"}
                      </p>
                      <p className="mt-1 font-semibold text-[#25223F]">
                        #{id}
                      </p>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-sm text-gray-500">
                        Total Payable
                      </p>
                      <p className="mt-1 text-2xl font-black text-[#6551D8]">
                        {formatAmount(amount)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-[#F2F0FF] p-4">
                    <div className="flex gap-2 text-[#6551D8]">
                      <ShieldCheck size={19} className="shrink-0" />
                      <p className="text-xs leading-5">
                        {isGigPayment
                          ? "Your GIG funding payment will remain pending until ReachKet Admin verifies and approves it."
                          : "Your subscription will remain pending until ReachKet Admin verifies and approves your payment."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-gray-500">
                    <Clock size={16} className="mt-0.5 shrink-0" />
                    Payment verification may take some time.
                  </div>
                </div>
              </div>
            ) : null}
          </>
        )}

        {/* PAYMENT CONFIRMATION */}

        {submitted && (
          <div className="rounded-2xl border border-[#E9E7F5] bg-white p-6 shadow-sm sm:p-10">

            <div className="mx-auto max-w-2xl text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 size={42} className="text-green-600" />
              </div>

              <h2 className="mt-5 text-2xl font-black text-[#25223F]">
                Payment Submitted Successfully!
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#85839D]">
                Your payment information has been received. ReachKet Admin
                will review your transaction before{" "}
                {isGigPayment
                  ? "processing your GIG funding."
                  : "activating your subscription."}
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2 text-sm font-bold text-amber-800">
                <Clock size={17} />
                Pending Admin Approval
              </div>
            </div>

            {/* SUBMITTED PAYMENT DETAILS */}

            <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-[#E9E7F5] p-6">

              <h3 className="text-lg font-black text-[#25223F]">
                Submitted Payment Details
              </h3>

              <div className="mt-5 space-y-4">

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Payment ID
                  </span>
                  <span className="font-bold text-[#25223F]">
                    #{payment?.id}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    {isGigPayment ? "GIG ID" : "Subscription ID"}
                  </span>
                  <span className="font-bold text-[#25223F]">
                    #{id}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Payment Method
                  </span>
                  <span className="font-bold text-[#25223F]">
                    {selectedPaymentAccount?.provider || "Manual Payment"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Sender Account
                  </span>
                  <span className="font-bold text-[#25223F]">
                    {senderAccount}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Transaction ID
                  </span>
                  <span className="break-all text-right font-bold text-[#25223F]">
                    {transactionId}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Payment Amount
                  </span>
                  <span className="font-black text-[#6551D8]">
                    {formatAmount(amount)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500">
                    Payment Proof
                  </span>
                  <span className="max-w-[60%] break-all text-right font-semibold text-[#25223F]">
                    {proof?.name}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between gap-4">
                    <span className="text-sm font-bold text-gray-600">
                      Payment Status
                    </span>
                    <span className="font-black text-amber-600">
                      PENDING
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between gap-4">
                    <span className="text-sm font-bold text-gray-600">
                      {isGigPayment ? "GIG Funding" : "Subscription"} Status
                    </span>
                    <span className="font-black text-amber-600">
                      PENDING
                    </span>
                  </div>
                </div>

              </div>
            </div>

            {/* NEXT STEP */}

            <div className="mx-auto mt-6 max-w-2xl rounded-xl bg-[#F2F0FF] p-5">
              <div className="flex items-start gap-3 text-[#6551D8]">
                <ShieldCheck size={22} className="shrink-0" />

                <div>
                  <p className="font-bold">
                    What happens next?
                  </p>

                  <p className="mt-1 text-sm leading-6">
                    {isGigPayment
                      ? "Our Admin team will verify your transaction. Your GIG funding will proceed after approval."
                      : "Our Admin team will verify your transaction. Your package quota and subscription benefits will become available after approval."}
                  </p>
                </div>
              </div>
            </div>

            {/* NAVIGATION */}

            <div className="mt-7 flex flex-wrap justify-center gap-3">

              <Link
                to="/brand/dashboard"
                className="rounded-xl bg-[#6551D8] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#4938C2]"
              >
                Go to Dashboard
              </Link>

              <Link
                to={backPath}
                className="rounded-xl border border-[#E9E7F5] px-6 py-3 text-sm font-bold text-[#6551D8] transition hover:bg-[#F5F2FF]"
              >
                {isGigPayment ? "View GIGs" : "View Packages"}
              </Link>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
