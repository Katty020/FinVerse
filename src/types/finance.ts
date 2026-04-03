export type Role = "viewer" | "admin";
export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  type: TransactionType;
  amount: number;
}

export interface Filters {
  search: string;
  category: string;
  type: "all" | TransactionType;
  sortBy: "dateDesc" | "dateAsc" | "amountDesc" | "amountAsc";
}

export interface Insight {
  title: string;
  value: string;
  note: string;
}

export interface DashboardState {
  transactions: Transaction[];
  role: Role;
  theme: "light" | "dark";
  filters: Filters;
  budgets: Record<string, number>;
  loaded: boolean;
  loading: boolean;
}
