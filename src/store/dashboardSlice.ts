import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DashboardState, Filters, Role, Transaction } from "@/types/finance";
import { defaultBudgets } from "@/lib/mockData";

const initialFilters: Filters = {
  search: "",
  category: "all",
  type: "all",
  sortBy: "dateDesc",
};

const initialState: DashboardState = {
  transactions: [],
  role: "viewer",
  theme: "light",
  filters: initialFilters,
  budgets: defaultBudgets,
  loaded: false,
  loading: false,
};

interface PersistedState {
  transactions?: Transaction[];
  role?: Role;
  theme?: "light" | "dark";
  budgets?: Record<string, number>;
}

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    hydrateFromStorage: (state, action: PayloadAction<PersistedState>) => {
      const data = action.payload;
      state.transactions = data.transactions ?? state.transactions;
      state.role = data.role ?? state.role;
      state.theme = data.theme ?? state.theme;
      state.budgets = data.budgets ?? state.budgets;
      state.loaded = true;
    },
    setTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.transactions = action.payload;
      state.loaded = true;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setRole: (state, action: PayloadAction<Role>) => {
      state.role = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.theme = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<Filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialFilters;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions.unshift(action.payload);
    },
    updateTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions = state.transactions.map((item) =>
        item.id === action.payload.id ? action.payload : item,
      );
    },
    deleteTransaction: (state, action: PayloadAction<string>) => {
      state.transactions = state.transactions.filter((item) => item.id !== action.payload);
    },
    setBudget: (state, action: PayloadAction<{ category: string; amount: number }>) => {
      state.budgets[action.payload.category] = action.payload.amount;
    },
  },
});

export const {
  hydrateFromStorage,
  setTransactions,
  setLoading,
  setRole,
  toggleTheme,
  setTheme,
  setFilters,
  clearFilters,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setBudget,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
