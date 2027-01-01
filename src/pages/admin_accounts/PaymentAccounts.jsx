
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Wallet,
  Building2,
  Smartphone,
  Pencil,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Copy,
} from "lucide-react";

import api from "../../api/axios";

const EMPTY_FORM = {
  provider: "BKASH",
  account_name: "",
  account_number: "",
  bank_name: "",
  branch_name: "",
  routing_number: "",
  instructions: "",
  is_active: true,
  sort_order: 0,
};

const PROVIDERS = [
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "BANK", label: "Bank Transfer" },
];

function getErrorMessage(error) {
  const data = error.response?.data;

  if (data?.message) return data.message;
  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
      )
      .join("\n");
  }

  return error.message || "Something went wrong.";
}

function PaymentAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/payments/admin/payment-accounts/"
      );

      setAccounts(response.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const matchesProvider =
        providerFilter === "ALL" ||
        account.provider === providerFilter;

      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        !keyword ||
        [
          account.account_name,
          account.account_number,
          account.bank_name,
          account.branch_name,
          account.provider,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(keyword)
          );

      return matchesProvider && matchesSearch;
    });
  }, [accounts, search, providerFilter]);

  const activeCount = accounts.filter(
    (account) => account.is_active
  ).length;

  const inactiveCount = accounts.length - activeCount;

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (account) => {
    setEditingId(account.id);

    setForm({
      provider: account.provider || "BKASH",
      account_name: account.account_name || "",
      account_number: account.account_number || "",
      bank_name: account.bank_name || "",
      branch_name: account.branch_name || "",
      routing_number: account.routing_number || "",
      instructions: account.instructions || "",
      is_active: account.is_active,
      sort_order: account.sort_order ?? 0,
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : name === "sort_order"
            ? value === ""
              ? 0
              : Number(value)
            : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      if (editingId) {
        await api.patch(
          `/payments/admin/payment-accounts/${editingId}/`,
          payload
        );

        setSuccess("Payment account updated successfully.");
      } else {
        await api.post(
          "/payments/admin/payment-accounts/",
          payload
        );

        setSuccess("Payment account created successfully.");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...EMPTY_FORM });

      await fetchAccounts();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (account) => {
    const action = account.is_active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this payment account?`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/payments/admin/payment-accounts/${account.id}/`,
        { is_active: !account.is_active }
      );

      setSuccess(
        `Payment account ${account.is_active ? "deactivated" : "activated"} successfully.`
      );

      await fetchAccounts();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const copyAccountNumber = async (number) => {
    try {
      await navigator.clipboard.writeText(number);
      setSuccess("Account number copied.");
    } catch {
      setError("Unable to copy account number.");
    }
  };

  const providerIcon = (provider) => {
    if (provider === "BANK") {
      return <Building2 size={20} />;
    }

    return <Smartphone size={20} />;
  };

  const providerLabel = (provider) =>
    PROVIDERS.find((item) => item.value === provider)?.label ||
    provider;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-600">
              Finance & Payments
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Payment Accounts
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage payment accounts available to brands during checkout.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={fetchAccounts}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={17} />
              Add Account
            </button>
          </div>
        </div>

        {/* ALERTS */}
        {error && !modalOpen && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="whitespace-pre-line">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <p>{success}</p>
            <button
              onClick={() => setSuccess("")}
              className="ml-auto"
              type="button"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* SUMMARY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Accounts
              </p>
              <Wallet className="text-blue-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {accounts.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Active Accounts
              </p>
              <CheckCircle2 className="text-green-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Inactive Accounts
              </p>
              <XCircle className="text-slate-400" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {inactiveCount}
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search account name, number or bank..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={providerFilter}
            onChange={(event) =>
              setProviderFilter(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Providers</option>
            {PROVIDERS.map((provider) => (
              <option
                key={provider.value}
                value={provider.value}
              >
                {provider.label}
              </option>
            ))}
          </select>
        </div>

        {/* ACCOUNT LIST */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Configured Payment Accounts
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredAccounts.length} account(s) found
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 className="animate-spin" size={20} />
              Loading payment accounts...
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Wallet size={38} className="text-slate-300" />
              <h3 className="mt-4 font-semibold text-slate-800">
                No payment accounts found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add a payment account to make it available during brand checkout.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add Payment Account
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredAccounts.map((account) => (
                <div
                  key={account.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      {providerIcon(account.provider)}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {providerLabel(account.provider)}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            account.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {account.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {account.account_name}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                        <span>{account.account_number}</span>

                        <button
                          type="button"
                          onClick={() =>
                            copyAccountNumber(account.account_number)
                          }
                          title="Copy account number"
                          className="text-slate-400 hover:text-blue-600"
                        >
                          <Copy size={14} />
                        </button>
                      </div>

                      {account.provider === "BANK" && (
                        <p className="mt-1 text-xs text-slate-500">
                          {[account.bank_name, account.branch_name]
                            .filter(Boolean)
                            .join(" · ")}
                          {account.routing_number
                            ? ` · Routing: ${account.routing_number}`
                            : ""}
                        </p>
                      )}

                      {account.instructions && (
                        <p className="mt-2 max-w-2xl whitespace-pre-line text-xs text-slate-400">
                          {account.instructions}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(account)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(account)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                        account.is_active
                          ? "border border-red-200 text-red-600 hover:bg-red-50"
                          : "border border-green-200 text-green-700 hover:bg-green-50"
                      }`}
                    >
                      {account.is_active
                        ? "Deactivate"
                        : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Payment Account" : "Add Payment Account"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Configure the account details shown to brands at checkout.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">

                {error && (
                  <div className="whitespace-pre-line rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Payment Provider *
                  </label>

                  <select
                    name="provider"
                    value={form.provider}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {PROVIDERS.map((provider) => (
                      <option
                        key={provider.value}
                        value={provider.value}
                      >
                        {provider.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Account Name *
                    </label>
                    <input
                      name="account_name"
                      value={form.account_name}
                      onChange={handleChange}
                      required
                      maxLength={150}
                      placeholder="Account holder name"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Account Number *
                    </label>
                    <input
                      name="account_number"
                      value={form.account_number}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {form.provider === "BANK" && (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-800">
                      Bank Details
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Bank Name
                        </label>
                        <input
                          name="bank_name"
                          value={form.bank_name}
                          onChange={handleChange}
                          maxLength={150}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Branch Name
                        </label>
                        <input
                          name="branch_name"
                          value={form.branch_name}
                          onChange={handleChange}
                          maxLength={150}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Routing Number
                        </label>
                        <input
                          name="routing_number"
                          value={form.routing_number}
                          onChange={handleChange}
                          maxLength={50}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Payment Instructions
                  </label>
                  <textarea
                    name="instructions"
                    value={form.instructions}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Explain how the brand should complete the payment..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="sort_order"
                    min="0"
                    value={form.sort_order}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Lower numbers appear first.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Active Payment Account
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      Active accounts are visible to brands during checkout.
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  {editingId ? "Save Changes" : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentAccounts;
