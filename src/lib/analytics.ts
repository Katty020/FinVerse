import { format, parseISO, startOfMonth, subMonths } from "date-fns";
import { Insight, Transaction } from "@/types/finance";

export function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function summarize(transactions: Transaction[]) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, item) => acc + item.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, item) => acc + item.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

export function filterTransactions(
  transactions: Transaction[],
  filters: {
    search: string;
    category: string;
    type: "all" | "income" | "expense";
    sortBy: "dateDesc" | "dateAsc" | "amountDesc" | "amountAsc";
  },
): Transaction[] {
  const search = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((item) => {
    const matchesSearch =
      !search ||
      item.description.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);
    const matchesCategory = filters.category === "all" || item.category === filters.category;
    const matchesType = filters.type === "all" || item.type === filters.type;
    return matchesSearch && matchesCategory && matchesType;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (filters.sortBy === "dateDesc") return +new Date(b.date) - +new Date(a.date);
    if (filters.sortBy === "dateAsc") return +new Date(a.date) - +new Date(b.date);
    if (filters.sortBy === "amountDesc") return b.amount - a.amount;
    return a.amount - b.amount;
  });

  return sorted;
}

export function monthlyTrend(transactions: Transaction[]) {
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = startOfMonth(subMonths(new Date(), 5 - index));
    const key = format(monthDate, "yyyy-MM");

    const monthItems = transactions.filter((item) => format(parseISO(item.date), "yyyy-MM") === key);
    const income = monthItems
      .filter((item) => item.type === "income")
      .reduce((acc, item) => acc + item.amount, 0);
    const expense = monthItems
      .filter((item) => item.type === "expense")
      .reduce((acc, item) => acc + item.amount, 0);

    return {
      month: format(monthDate, "MMM"),
      balance: income - expense,
      income,
      expense,
    };
  });
}

export function categoryBreakdown(transactions: Transaction[]) {
  const expenses = transactions.filter((item) => item.type === "expense");
  const map = new Map<string, number>();

  expenses.forEach((item) => {
    map.set(item.category, (map.get(item.category) ?? 0) + item.amount);
  });

  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function generateInsights(transactions: Transaction[]): Insight[] {
  const breakdown = categoryBreakdown(transactions);
  const top = breakdown[0];

  const now = new Date();
  const thisMonth = format(now, "yyyy-MM");
  const lastMonth = format(subMonths(now, 1), "yyyy-MM");

  const sumByMonth = (monthKey: string, type: "income" | "expense") =>
    transactions
      .filter((t) => format(parseISO(t.date), "yyyy-MM") === monthKey && t.type === type)
      .reduce((acc, t) => acc + t.amount, 0);

  const currentExpense = sumByMonth(thisMonth, "expense");
  const previousExpense = sumByMonth(lastMonth, "expense");
  const delta = previousExpense === 0 ? 0 : ((currentExpense - previousExpense) / previousExpense) * 100;

  const allIncome = transactions.filter((t) => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const allExpense = transactions.filter((t) => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const ratio = allIncome === 0 ? 0 : (allExpense / allIncome) * 100;

  return [
    {
      title: "Highest Spending Category",
      value: top ? `${top.name} (${currency(top.value)})` : "No expenses yet",
      note: "Category drawing the largest monthly outflow.",
    },
    {
      title: "Monthly Expense Comparison",
      value: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs last month`,
      note: "Tracks spending trend shift month over month.",
    },
    {
      title: "Spend-to-Income Ratio",
      value: `${ratio.toFixed(1)}%`,
      note: "Lower values indicate stronger cash retention.",
    },
  ];
}

export function exportCsv(transactions: Transaction[]): string {
  const header = ["Date", "Description", "Category", "Type", "Amount"];
  const rows = transactions.map((t) => [
    format(parseISO(t.date), "yyyy-MM-dd"),
    t.description,
    t.category,
    t.type,
    t.amount.toString(),
  ]);

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(","))
    .join("\n");
}
