
import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  Clock,
  ArrowDownToLine,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  AlertCircle,
  LoaderCircle,
  CalendarDays,
  CircleDollarSign,
} from "lucide-react";
import api from "../../api/axios";

const formatMoney = (amount, currency = "BDT") => {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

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

const getTransactionLabel = (type) => {
  const labels = {
    CREDIT: "Money Received",
    DEBIT: "Money Deducted",
    EARNING: "Earning",
    WITHDRAWAL: "Withdrawal",
    REFUND: "Refund",
  };

  return labels[type] || String(type || "Transaction").replaceAll("_", " ");
};

function BalanceCard({ title, amount, currency, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon size={21} />
        </div>
        <span className="text-xs font-medium text-slate-400">
          {description}
        </span>
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>

      <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">
        {formatMoney(amount, currency)}
      </h2>
    </div>
  );
}

export default function StudentWallet() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchWalletData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [walletResponse, transactionResponse] = await Promise.all([
        api.get("/wallet/"),
        api.get("/wallet/transactions/"),
      ]);

      setWallet(walletResponse.data?.data || null);

      const transactionData = transactionResponse.data?.data;

      setTransactions(
        Array.isArray(transactionData)
          ? transactionData
          : []
      );
    } catch (err) {
      console.error("Wallet loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load wallet information. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWalletData();
  }, [fetchWalletData]);

  const currency = wallet?.currency || "BDT";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto animate-spin text-slate-700" size={36} />
          <p className="mt-3 text-sm text-slate-500">
            Loading your wallet...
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
              <Wallet size={25} className="text-slate-800" />
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                My Wallet
              </h1>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Track your earnings, available balance and withdrawals.
            </p>
          </div>

          <button
            onClick={() => fetchWalletData(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button
              onClick={() => fetchWalletData()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Balance Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <BalanceCard
            title="Available Balance"
            amount={wallet?.available_balance}
            currency={currency}
            icon={Wallet}
            description="Ready to use"
          />

          <BalanceCard
            title="Pending Balance"
            amount={wallet?.pending_balance}
            currency={currency}
            icon={Clock}
            description="Processing"
          />

          <BalanceCard
            title="Total Earned"
            amount={wallet?.total_earned}
            currency={currency}
            icon={TrendingUp}
            description="Lifetime earnings"
          />

          <BalanceCard
            title="Total Withdrawn"
            amount={wallet?.total_withdrawn}
            currency={currency}
            icon={ArrowDownToLine}
            description="Lifetime withdrawals"
          />
        </div>

        {/* Wallet Overview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <CircleDollarSign size={21} className="text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">
              Wallet Overview
            </h2>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Current Available Balance</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {formatMoney(wallet?.available_balance, currency)}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Your current withdrawable wallet balance.
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Pending</span>
                <span className="font-semibold text-amber-600">
                  {formatMoney(wallet?.pending_balance, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Total Earned</span>
                <span className="font-semibold text-emerald-700">
                  {formatMoney(wallet?.total_earned, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Total Withdrawn</span>
                <span className="font-semibold text-slate-800">
                  {formatMoney(wallet?.total_withdrawn, currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <History size={20} className="text-slate-700" />
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Transactions
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Your latest wallet activities.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {transactions.length} transactions
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <History size={25} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                No transactions yet
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Your wallet transactions will appear here.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Transaction</th>
                      <th className="px-6 py-4 font-semibold">Source</th>
                      <th className="px-6 py-4 font-semibold">Reference</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 text-right font-semibold">Amount</th>
                      <th className="px-6 py-4 text-right font-semibold">Balance After</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((transaction) => {
                      const isCredit = [
                        "CREDIT",
                        "EARNING",
                        "REFUND",
                      ].includes(transaction.transaction_type);

                      return (
                        <tr key={transaction.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-9 w-9 items-center justify-center rounded-full ${
                                isCredit
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-red-50 text-red-600"
                              }`}>
                                {isCredit ? (
                                  <ArrowDownLeft size={17} />
                                ) : (
                                  <ArrowUpRight size={17} />
                                )}
                              </div>

                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {getTransactionLabel(transaction.transaction_type)}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {transaction.description || "Wallet transaction"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {transaction.source || "—"}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {transaction.reference || "—"}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-500">
                            {formatDate(transaction.created_at)}
                          </td>

                          <td className={`px-6 py-4 text-right text-sm font-bold ${
                            isCredit ? "text-emerald-700" : "text-red-600"
                          }`}>
                            {isCredit ? "+" : "-"}
                            {formatMoney(transaction.amount, currency)}
                          </td>

                          <td className="px-6 py-4 text-right text-sm font-semibold text-slate-800">
                            {formatMoney(transaction.balance_after, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Transactions */}
              <div className="divide-y divide-slate-100 md:hidden">
                {transactions.map((transaction) => {
                  const isCredit = [
                    "CREDIT",
                    "EARNING",
                    "REFUND",
                  ].includes(transaction.transaction_type);

                  return (
                    <div key={transaction.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            isCredit
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-600"
                          }`}>
                            {isCredit ? (
                              <ArrowDownLeft size={18} />
                            ) : (
                              <ArrowUpRight size={18} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">
                              {getTransactionLabel(transaction.transaction_type)}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {transaction.description || "Wallet transaction"}
                            </p>
                          </div>
                        </div>

                        <p className={`shrink-0 text-sm font-bold ${
                          isCredit ? "text-emerald-700" : "text-red-600"
                        }`}>
                          {isCredit ? "+" : "-"}
                          {formatMoney(transaction.amount, currency)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pl-[52px] text-xs">
                        <div>
                          <p className="text-slate-400">Reference</p>
                          <p className="mt-1 break-all text-slate-700">
                            {transaction.reference || "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-slate-400">Balance After</p>
                          <p className="mt-1 font-semibold text-slate-700">
                            {formatMoney(transaction.balance_after, currency)}
                          </p>
                        </div>

                        <div className="col-span-2 flex items-center gap-1 text-slate-500">
                          <CalendarDays size={13} />
                          {formatDate(transaction.created_at)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Footer Information */}
        {wallet && (
          <p className="text-center text-xs text-slate-400">
            Wallet created: {formatDate(wallet.created_at)}
          </p>
        )}
      </div>
    </div>
  );
}
