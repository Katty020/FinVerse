"use client";

import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { format, parseISO } from "date-fns";
import {
  MoonStar,
  Sun,
  Search,
  Download,
  Plus,
  Pencil,
  Trash2,
  X,
  Shield,
  Eye,
  Command as CommandIcon,
} from "lucide-react";
import {
  addTransaction,
  clearFilters,
  deleteTransaction,
  setFilters,
  setLoading,
  setRole,
  setTransactions,
  toggleTheme,
  updateTransaction,
  setBudget,
} from "@/store/dashboardSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTransactions } from "@/lib/mockApi";
import {
  categoryBreakdown,
  currency,
  exportCsv,
  filterTransactions,
  generateInsights,
  monthlyTrend,
  summarize,
} from "@/lib/analytics";
import { Transaction, TransactionType } from "@/types/finance";
import Link from "next/link";

const chartColors = ["#0ea5e9", "#14b8a6", "#2563eb", "#4f46e5", "#22c55e", "#f59e0b"];

const inputStyle =
  "h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-900";

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function TransactionModal({
  onClose,
  onSave,
  initial,
}: {
  onClose: () => void;
  onSave: (tx: Transaction) => void;
  initial?: Transaction | null;
}) {
  const [form, setForm] = useState<Transaction>(
    initial ?? {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      description: "",
      category: "General",
      type: "expense",
      amount: 0,
    },
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{initial ? "Edit Transaction" : "Add Transaction"}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className={inputStyle}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <input
            className={inputStyle}
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          />
          <input
            className={inputStyle}
            type="date"
            value={form.date.slice(0, 10)}
            onChange={(e) => setForm((prev) => ({ ...prev, date: new Date(e.target.value).toISOString() }))}
          />
          <select
            className={inputStyle}
            value={form.type}
            onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as TransactionType }))}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input
            className={inputStyle}
            type="number"
            placeholder="Amount"
            min={0}
            value={form.amount}
            onChange={(e) => setForm((prev) => ({ ...prev, amount: Number(e.target.value) }))}
          />
        </div>

        <button
          onClick={() => {
            if (!form.description.trim() || !form.category.trim() || form.amount <= 0) return;
            onSave(form);
            onClose();
          }}
          className="mt-5 inline-flex h-10 items-center rounded-xl bg-cyan-500 px-5 text-sm font-semibold text-white transition hover:bg-cyan-600"
        >
          Save Transaction
        </button>
      </div>
    </div>
  );
}

function SkeletonBlock() {
  return <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />;
}

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.dashboard);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!state.loaded || state.transactions.length) return;
    let active = true;
    dispatch(setLoading(true));
    fetchTransactions()
      .then((data) => {
        if (active) dispatch(setTransactions(data));
      })
      .finally(() => {
        if (active) dispatch(setLoading(false));
      });

    return () => {
      active = false;
    };
  }, [dispatch, state.loaded, state.transactions.length]);

  const filtered = useMemo(
    () => filterTransactions(state.transactions, state.filters),
    [state.transactions, state.filters],
  );
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const trend = useMemo(() => monthlyTrend(filtered), [filtered]);
  const pie = useMemo(() => categoryBreakdown(filtered), [filtered]);
  const insights = useMemo(() => generateInsights(filtered), [filtered]);

  const categories = useMemo(
    () => ["all", ...new Set(state.transactions.map((item) => item.category))],
    [state.transactions],
  );

  const monthExpense = pie.reduce((acc, item) => acc + item.value, 0);

  const budgetRows = Object.entries(state.budgets).map(([category, budget]) => {
    const spent = pie.find((item) => item.name === category)?.value ?? 0;
    const pct = budget === 0 ? 0 : Math.min((spent / budget) * 100, 120);
    return { category, budget, spent, pct };
  });

  if (!state.loaded) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_10%_0%,#e0f7ff_0,#f8fbff_45%,#f5f6fa_100%)] px-4 py-6 dark:bg-[radial-gradient(circle_at_10%_0%,#0f172a_0,#050816_50%,#02030a_100%)] md:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-4 md:grid-cols-2">
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_0%,#e0f7ff_0,#f8fbff_45%,#f5f6fa_100%)] px-4 py-6 text-slate-900 dark:bg-[radial-gradient(circle_at_10%_0%,#0f172a_0,#050816_50%,#02030a_100%)] dark:text-slate-100 md:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-6 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Finance Dashboard</h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">Track, analyze, and optimize your money flow.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/" className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700">
                Landing
              </Link>
              <button
                onClick={() => setCommandOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
              >
                <CommandIcon size={15} /> Quick Actions
              </button>
              <button
                onClick={() => dispatch(toggleTheme())}
                className="rounded-xl border border-slate-300 p-2 dark:border-slate-700"
                aria-label="Toggle theme"
              >
                {state.theme === "light" ? <MoonStar size={18} /> : <Sun size={18} />}
              </button>
              <select
                className={inputStyle}
                value={state.role}
                onChange={(e) => dispatch(setRole(e.target.value as "viewer" | "admin"))}
              >
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Balance", value: currency(summary.balance), tone: "from-cyan-500 to-blue-600" },
            { label: "Income", value: currency(summary.income), tone: "from-emerald-500 to-green-600" },
            { label: "Expenses", value: currency(summary.expenses), tone: "from-rose-500 to-red-600" },
            { label: "MoM Expense", value: currency(monthExpense), tone: "from-violet-500 to-indigo-600" },
          ].map((item) => (
            <article key={item.label} className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
              <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className={`mt-2 bg-gradient-to-r ${item.tone} bg-clip-text text-3xl font-bold text-transparent`}>
                {item.value}
              </p>
            </article>
          ))}
        </section>

        {state.loading ? (
          <section className="mb-6 grid gap-4 md:grid-cols-2">
            <SkeletonBlock />
            <SkeletonBlock />
          </section>
        ) : (
          <section className="mb-6 grid gap-4 md:grid-cols-2">
            <article className="h-80 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
              <h2 className="mb-3 text-lg font-semibold">Balance Trend (6 Months)</h2>
              <ResponsiveContainer width="100%" height="88%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.08} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => {
                    const normalized = Array.isArray(value) ? value[0] : value;
                    return currency(Number(normalized ?? 0));
                  }} />
                  <Area type="monotone" dataKey="balance" stroke="#0891b2" fill="url(#balanceFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </article>

            <article className="h-80 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
              <h2 className="mb-3 text-lg font-semibold">Spending Breakdown</h2>
              <ResponsiveContainer width="100%" height="88%">
                <PieChart>
                  <Pie data={pie} dataKey="value" nameKey="name" outerRadius={95} label>
                    {pie.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => {
                    const normalized = Array.isArray(value) ? value[0] : value;
                    return currency(Number(normalized ?? 0));
                  }} />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </section>
        )}

        <section className="mb-6 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Transactions</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => downloadCsv("transactions.csv", exportCsv(filtered))}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm dark:border-slate-700"
              >
                <Download size={16} /> Export CSV
              </button>
              {state.role === "admin" && (
                <button
                  onClick={() => {
                    setEditTarget(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-500 px-4 text-sm font-semibold text-white"
                >
                  <Plus size={16} /> Add
                </button>
              )}
            </div>
          </div>

          <div className="mb-3 grid gap-2 md:grid-cols-5">
            <label className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-3 text-slate-400" size={16} />
              <input
                className={`${inputStyle} w-full pl-9`}
                placeholder="Search description or category"
                value={state.filters.search}
                onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
              />
            </label>
            <select
              className={inputStyle}
              value={state.filters.category}
              onChange={(e) => dispatch(setFilters({ category: e.target.value }))}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              className={inputStyle}
              value={state.filters.type}
              onChange={(e) => dispatch(setFilters({ type: e.target.value as "all" | "income" | "expense" }))}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              className={inputStyle}
              value={state.filters.sortBy}
              onChange={(e) =>
                dispatch(
                  setFilters({
                    sortBy: e.target.value as "dateDesc" | "dateAsc" | "amountDesc" | "amountAsc",
                  }),
                )
              }
            >
              <option value="dateDesc">Newest</option>
              <option value="dateAsc">Oldest</option>
              <option value="amountDesc">Amount High-Low</option>
              <option value="amountAsc">Amount Low-High</option>
            </select>
          </div>

          <button
            onClick={() => dispatch(clearFilters())}
            className="mb-3 rounded-lg text-sm text-cyan-700 underline underline-offset-4 dark:text-cyan-300"
          >
            Clear filters
          </button>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No transactions found for current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Description</th>
                    <th className="pb-2">Category</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-3">{format(parseISO(item.date), "dd MMM yyyy")}</td>
                      <td className="py-3">{item.description}</td>
                      <td className="py-3">{item.category}</td>
                      <td className="py-3">
                        <span className={`rounded-full px-2 py-1 text-xs ${item.type === "income" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 font-semibold">{currency(item.amount)}</td>
                      <td className="py-3">
                        {state.role === "admin" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditTarget(item);
                                setModalOpen(true);
                              }}
                              className="rounded-md border border-slate-300 p-1 dark:border-slate-700"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => dispatch(deleteTransaction(item.id))}
                              className="rounded-md border border-rose-300 p-1 text-rose-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Eye size={13} /> Read only
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Insights</h2>
              <span className="text-xs text-slate-500">Auto generated</span>
            </div>
            <div className="space-y-3">
              {insights.map((insight) => (
                <div key={insight.title} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wider text-slate-500">{insight.title}</p>
                  <p className="mt-1 text-xl font-bold">{insight.value}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{insight.note}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
            <h2 className="mb-3 text-lg font-semibold">Budget Goals</h2>
            <div className="space-y-3">
              {budgetRows.map((row) => (
                <div key={row.category} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="font-medium">{row.category}</p>
                    <p className="text-sm text-slate-500">{currency(row.spent)} / {currency(row.budget)}</p>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full ${row.pct > 100 ? "bg-rose-500" : "bg-cyan-500"}`}
                      style={{ width: `${Math.min(row.pct, 100)}%` }}
                    />
                  </div>
                  {state.role === "admin" && (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        className={`${inputStyle} h-9 w-28`}
                        defaultValue={row.budget}
                        onBlur={(e) => dispatch(setBudget({ category: row.category, amount: Number(e.target.value) || 0 }))}
                      />
                      <span className="text-xs text-slate-500">Set budget</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mb-10 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
          <h2 className="mb-3 text-lg font-semibold">Monthly Income vs Expense</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => {
                  const normalized = Array.isArray(value) ? value[0] : value;
                  return currency(Number(normalized ?? 0));
                }} />
                <Bar dataKey="income" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {modalOpen && (
        <TransactionModal
          key={editTarget?.id ?? "new"}
          initial={editTarget}
          onClose={() => setModalOpen(false)}
          onSave={(transaction) => {
            if (editTarget) {
              dispatch(updateTransaction(transaction));
            } else {
              dispatch(addTransaction(transaction));
            }
          }}
        />
      )}

      {commandOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="command-palette-title">
          <button
            type="button"
            aria-label="Close quick actions"
            className="fixed inset-0 bg-slate-900/45"
            onClick={() => setCommandOpen(false)}
          />
          <div className="fixed left-1/2 top-[20%] w-[92%] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <h2 id="command-palette-title" className="sr-only">
              Quick actions
            </h2>
            <Command label="Quick actions">
              <Command.Input className="h-12 w-full border-b border-slate-200 bg-transparent px-4 outline-none dark:border-slate-700" placeholder="Type a command or search..." />
              <Command.List className="max-h-80 overflow-y-auto p-2">
                <Command.Empty className="p-4 text-sm text-slate-500">No results.</Command.Empty>
                <Command.Group heading="Navigation" className="text-xs text-slate-500">
                  <Command.Item
                    className="cursor-pointer rounded-lg p-3 data-[selected=true]:bg-slate-100 dark:data-[selected=true]:bg-slate-800"
                    onSelect={() => {
                      setCommandOpen(false);
                      window.location.href = "/";
                    }}
                  >
                    Go to Landing
                  </Command.Item>
                  <Command.Item
                    className="cursor-pointer rounded-lg p-3 data-[selected=true]:bg-slate-100 dark:data-[selected=true]:bg-slate-800"
                    onSelect={() => {
                      setCommandOpen(false);
                      setModalOpen(true);
                    }}
                  >
                    Add Transaction
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Mode" className="text-xs text-slate-500">
                  <Command.Item
                    className="cursor-pointer rounded-lg p-3 data-[selected=true]:bg-slate-100 dark:data-[selected=true]:bg-slate-800"
                    onSelect={() => {
                      dispatch(setRole("viewer"));
                      setCommandOpen(false);
                    }}
                  >
                    <span className="inline-flex items-center gap-2"><Eye size={14} />Switch to Viewer</span>
                  </Command.Item>
                  <Command.Item
                    className="cursor-pointer rounded-lg p-3 data-[selected=true]:bg-slate-100 dark:data-[selected=true]:bg-slate-800"
                    onSelect={() => {
                      dispatch(setRole("admin"));
                      setCommandOpen(false);
                    }}
                  >
                    <span className="inline-flex items-center gap-2"><Shield size={14} />Switch to Admin</span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </div>
        </div>
      )}
    </main>
  );
}
