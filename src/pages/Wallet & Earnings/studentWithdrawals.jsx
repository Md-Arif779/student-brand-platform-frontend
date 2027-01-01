
import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Wallet,
  CalendarDays,
  CreditCard,
  Send,
  History,
} from "lucide-react";
import api from "../../api/axios";

const PAYMENT_METHODS = [
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "BANK", label: "Bank Transfer" },
];

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
    icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    className: "bg-blue-50 text-blue-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
    icon: XCircle,
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-indigo-50 text-indigo-700",
    icon: Clock,
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
};

const formatMoney = (amount, currency = "BDT") =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: String(status || "Unknown").replaceAll("_", " "),
    className: "bg-slate-100 text-slate-600",
    icon: Clock,
  };

  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.className}`}>
      <Icon size={13} />
      {config.label}
    </span>
  );
}

export default function StudentWithdrawals() {
  const [wallet, setWallet] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    amount: "",
    payment_method: "BKASH",
    account_reference: "",
  });

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [walletRes, withdrawalRes] = await Promise.all([
        api.get("/wallet/"),
        api.get("/wallet/withdrawals/"),
      ]);

      setWallet(walletRes.data?.data || null);

      const withdrawalData = withdrawalRes.data?.data?.data;

      setWithdrawals(
        Array.isArray(withdrawalData)
          ? withdrawalData
          : []
      );
    } catch (err) {
      console.error("Withdrawal data error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load withdrawal information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const amount = Number(form.amount);
    const available = Number(wallet?.available_balance || 0);

    if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid withdrawal amount.");
      return;
    }

    if (amount > available) {
      setError("Withdrawal amount cannot exceed your available balance.");
      return;
    }

    if (!form.account_reference.trim()) {
      setError("Please enter your payment account details.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/wallet/withdrawals/", {
        amount: form.amount,
        payment_method: form.payment_method,
        account_reference: form.account_reference.trim(),
      });

      if (response.data?.success) {
        setSuccess(
          response.data.message || "Withdrawal request submitted successfully."
        );

        setForm({
          amount: "",
          payment_method: "BKASH",
          account_reference: "",
        });

        await fetchData(true);
      } else {
        setError(response.data?.message || "Unable to submit request.");
      }
    } catch (err) {
      console.error("Withdrawal submission error:", err);

      const responseData = err.response?.data;

      if (responseData?.errors) {
        const messages = Object.entries(responseData.errors)
          .map(([field, errors]) => {
            const message = Array.isArray(errors)
              ? errors.join(" ")
              : String(errors);

            return `${field}: ${message}`;
          })
          .join(" ");

        setError(messages || "Please check your submitted information.");
      } else {
        setError(
          responseData?.message ||
            "Withdrawal request failed. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const currency = wallet?.currency || "BDT";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle size={36} className="mx-auto animate-spin text-slate-700" />
          <p className="mt-3 text-sm text-slate-500">
            Loading withdrawals...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ArrowDownToLine size={25} className="text-slate-800" />
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Withdrawals
              </h1>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Request payouts and track your withdrawal history.
            </p>
          </div>

          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Available Balance */}
        <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <Wallet size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-300">
                Available Balance
              </p>
              <h2 className="mt-1 text-3xl font-bold">
                {formatMoney(wallet?.available_balance, currency)}
              </h2>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-300">
            Your withdrawal request cannot exceed your available wallet balance.
          </p>
        </div>

        {/* Withdrawal Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Send size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Request Withdrawal
              </h2>
              <p className="text-sm text-slate-500">
                Enter your payout information below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Withdrawal Amount ({currency})
                </label>

                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  max={wallet?.available_balance || undefined}
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Maximum available: {formatMoney(wallet?.available_balance, currency)}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Payment Method
                </label>

                <select
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {form.payment_method === "BANK"
                    ? "Bank Account Details"
                    : `${form.payment_method === "BKASH" ? "bKash" : "Nagad"} Account Number`}
                </label>

                <input
                  type="text"
                  name="account_reference"
                  value={form.account_reference}
                  onChange={handleChange}
                  placeholder={
                    form.payment_method === "BANK"
                      ? "Bank name, account name and account number"
                      : "Enter your mobile banking account number"
                  }
                  required
                  maxLength={255}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Verify your account details before submitting.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Withdrawal requests are subject to admin review.
              </p>

              <button
                type="submit"
                disabled={
                  submitting ||
                  Number(wallet?.available_balance || 0) <= 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ArrowDownToLine size={17} />
                    Submit Request
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Withdrawal History */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <History size={20} className="text-slate-700" />
                <h2 className="text-lg font-bold text-slate-900">
                  Withdrawal History
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Track all your previous payout requests.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {withdrawals.length} requests
            </span>
          </div>

          {withdrawals.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <CreditCard size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-800">
                No withdrawal requests
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your withdrawal history will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Request ID</th>
                    <th className="px-6 py-4 font-semibold">Payment Method</th>
                    <th className="px-6 py-4 font-semibold">Account</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Amount</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {withdrawals.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        #{item.id}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {PAYMENT_METHODS.find(
                          (method) => method.value === item.payment_method
                        )?.label || item.payment_method}
                      </td>

                      <td className="max-w-[220px] truncate px-6 py-4 text-sm text-slate-600">
                        {item.account_reference}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(item.created_at)}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-6 py-4 text-right text-sm font-bold text-slate-900">
                        {formatMoney(item.amount, item.currency || currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
