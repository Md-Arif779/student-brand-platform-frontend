
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle,
  RefreshCw,
  ArrowDownToLine,
  Search,
  CalendarDays,
  IndianRupee,
} from "lucide-react";
import api from "../../api/axios";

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

function StatCard({ title, amount, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {amount}
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-500">{description}</p>
    </div>
  );
}

export default function StudentEarnings() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      setError("");

      const [walletResponse, transactionResponse] = await Promise.all([
        api.get("/wallet/"),
        api.get("/wallet/transactions/"),
      ]);

      setWallet(walletResponse.data?.data || null);

      const transactionData = transactionResponse.data;
      const rows =
        transactionData?.results?.data ||
        transactionData?.data ||
        [];

      setTransactions(
        rows.filter((item) => item.source === "GIG_EARNING")
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load earnings information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "PENDING" && item.balance_type === "PENDING") ||
        (filter === "RELEASED" && item.balance_type === "AVAILABLE");

      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        String(item.description || "").toLowerCase().includes(query) ||
        String(item.reference || "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [transactions, filter, search]);

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <RefreshCw className="animate-spin text-lime-600" size={28} />
        <span className="ml-3 text-gray-600">Loading earnings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error}</p>
        <button
          onClick={fetchEarnings}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const currency = wallet?.currency || "BDT";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Earnings
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your gig income and earnings history.
          </p>
        </div>

        <button
          onClick={fetchEarnings}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Earnings"
          amount={formatMoney(wallet?.total_earned, currency)}
          icon={TrendingUp}
          color="bg-lime-100 text-lime-700"
          description="Your lifetime gig earnings"
        />

        <StatCard
          title="Pending Earnings"
          amount={formatMoney(wallet?.pending_balance, currency)}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
          description="Earnings awaiting approval"
        />

        <StatCard
          title="Available Earnings"
          amount={formatMoney(wallet?.available_balance, currency)}
          icon={Wallet}
          color="bg-blue-100 text-blue-700"
          description="Available for withdrawal"
        />

        <StatCard
          title="Total Withdrawn"
          amount={formatMoney(wallet?.total_withdrawn, currency)}
          icon={ArrowDownToLine}
          color="bg-purple-100 text-purple-700"
          description="Total withdrawal amount"
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Earnings History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your recorded gig earning transactions.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search earnings..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-lime-500"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            ["ALL", "All Earnings"],
            ["PENDING", "Pending"],
            ["RELEASED", "Released"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                filter === value
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                <th className="px-3 py-3">Description</th>
                <th className="px-3 py-3">Reference</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => {
                const pending = item.balance_type === "PENDING";

                return (
                  <tr
                    key={item.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-lime-100 p-2 text-lime-700">
                          <IndianRupee size={17} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            Gig Earning
                          </p>
                          <p className="max-w-[220px] truncate text-xs text-gray-500">
                            {item.description || "Gig earning transaction"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-xs text-gray-600">
                      {item.reference}
                    </td>

                    <td className="px-3 py-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {formatDate(item.created_at)}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          pending
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {pending ? (
                          <Clock size={13} />
                        ) : (
                          <CheckCircle size={13} />
                        )}
                        {pending ? "Pending" : "Released"}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-right text-sm font-bold text-gray-900">
                      +{formatMoney(item.amount, currency)}
                    </td>
                  </tr>
                );
              })}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-3 py-12 text-center">
                    <Wallet
                      size={32}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="text-sm font-semibold text-gray-600">
                      No earnings found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Your gig earnings will appear here.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
