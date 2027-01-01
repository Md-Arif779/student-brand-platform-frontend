
import { useCallback, useEffect, useState } from "react";
import {
  History,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from "lucide-react";
import api from "../../api/axios";

const PAGE_SIZE = 20;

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

const formatLabel = (value) =>
  String(value || "Unknown")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const isCreditTransaction = (transaction) => {
  const type = String(transaction.transaction_type || "").toUpperCase();

  return ["CREDIT", "EARNING", "REFUND"].includes(type);
};

export default function StudentTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const fetchTransactions = useCallback(async (pageNumber = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [transactionRes, walletRes] = await Promise.all([
        api.get(`/wallet/transactions/?page=${pageNumber}`),
        api.get("/wallet/"),
      ]);

      // DRF PageNumberPagination response:
      // { count, next, previous, results: { success, count, data: [] } }
      const result = transactionRes.data?.results;

      const rows = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(transactionRes.data?.data)
          ? transactionRes.data.data
          : [];

      setTransactions(rows);
      setCount(
        Number(transactionRes.data?.count ?? result?.count ?? rows.length)
      );
      setWallet(walletRes.data?.data || null);
      setPage(pageNumber);
    } catch (err) {
      console.error("Transactions loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load transactions. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions(1);
  }, [fetchTransactions]);

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    fetchTransactions(nextPage);
  };

  const currency = wallet?.currency || "BDT";

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <History size={25} className="text-slate-800" />
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Transactions
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              View and track all your wallet transactions.
            </p>
          </div>

          <button
            onClick={() => fetchTransactions(page, true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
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
            <p>{error}</p>
            <button
              onClick={() => fetchTransactions(page)}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Wallet Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Wallet size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Available Balance</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {formatMoney(wallet?.available_balance, currency)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Receipt size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Transactions</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {count}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Transaction History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest wallet activities appear first.
              </p>
            </div>

            <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {count} records
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center">
              <LoaderCircle size={34} className="animate-spin text-slate-700" />
              <p className="mt-3 text-sm text-slate-500">
                Loading transactions...
              </p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <History size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-800">
                No transactions found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your wallet activities will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Transaction</th>
                      <th className="px-6 py-4 font-semibold">Source</th>
                      <th className="px-6 py-4 font-semibold">Balance Type</th>
                      <th className="px-6 py-4 font-semibold">Reference</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 text-right font-semibold">Amount</th>
                      <th className="px-6 py-4 text-right font-semibold">Balance After</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((item) => {
                      const credit = isCreditTransaction(item);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-9 w-9 items-center justify-center rounded-full ${
                                credit
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-red-50 text-red-600"
                              }`}>
                                {credit ? (
                                  <ArrowDownLeft size={17} />
                                ) : (
                                  <ArrowUpRight size={17} />
                                )}
                              </div>

                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {formatLabel(item.transaction_type)}
                                </p>
                                <p className="max-w-48 truncate text-xs text-slate-400">
                                  {item.description || "Wallet transaction"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {formatLabel(item.source)}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {formatLabel(item.balance_type)}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {item.reference || "—"}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                            {formatDate(item.created_at)}
                          </td>

                          <td className={`whitespace-nowrap px-6 py-4 text-right text-sm font-bold ${
                            credit ? "text-emerald-700" : "text-red-600"
                          }`}>
                            {credit ? "+" : "-"}
                            {formatMoney(item.amount, currency)}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-slate-800">
                            {formatMoney(item.balance_after, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile and Tablet Cards */}
              <div className="divide-y divide-slate-100 lg:hidden">
                {transactions.map((item) => {
                  const credit = isCreditTransaction(item);

                  return (
                    <div key={item.id} className="space-y-4 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            credit
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-600"
                          }`}>
                            {credit ? (
                              <ArrowDownLeft size={18} />
                            ) : (
                              <ArrowUpRight size={18} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">
                              {formatLabel(item.transaction_type)}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {item.description || "Wallet transaction"}
                            </p>
                          </div>
                        </div>

                        <p className={`shrink-0 text-sm font-bold ${
                          credit ? "text-emerald-700" : "text-red-600"
                        }`}>
                          {credit ? "+" : "-"}
                          {formatMoney(item.amount, currency)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pl-[52px] text-xs">
                        <div>
                          <p className="text-slate-400">Source</p>
                          <p className="mt-1 font-medium text-slate-700">
                            {formatLabel(item.source)}
                          </p>
                        </div>

                        <div>
                          <p className="text-slate-400">Balance Type</p>
                          <p className="mt-1 font-medium text-slate-700">
                            {formatLabel(item.balance_type)}
                          </p>
                        </div>

                        <div>
                          <p className="text-slate-400">Reference</p>
                          <p className="mt-1 break-all font-medium text-slate-700">
                            {item.reference || "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-slate-400">Balance After</p>
                          <p className="mt-1 font-semibold text-slate-800">
                            {formatMoney(item.balance_after, currency)}
                          </p>
                        </div>

                        <div className="col-span-2 flex items-center gap-1 text-slate-500">
                          <CalendarDays size={13} />
                          {formatDate(item.created_at)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && count > PAGE_SIZE && (
            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-sm text-slate-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, count)} of {count}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="px-2 text-sm font-semibold text-slate-700">
                  {page} / {totalPages}
                </span>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
