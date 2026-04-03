"use client";

import { PropsWithChildren, useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { hydrateFromStorage } from "@/store/dashboardSlice";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

function PersistGate({ children }: PropsWithChildren) {
  useEffect(() => {
    const raw = window.localStorage.getItem("finance-dashboard-state");
    if (raw) {
      try {
        store.dispatch(hydrateFromStorage(JSON.parse(raw)));
        applyTheme(store.getState().dashboard.theme);
      } catch {
        window.localStorage.removeItem("finance-dashboard-state");
        applyTheme("light");
      }
    } else {
      store.dispatch(hydrateFromStorage({}));
      applyTheme("light");
    }
  }, []);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      const state = store.getState().dashboard;
      const payload = {
        transactions: state.transactions,
        role: state.role,
        theme: state.theme,
        budgets: state.budgets,
      };
      window.localStorage.setItem("finance-dashboard-state", JSON.stringify(payload));
      applyTheme(state.theme);
    });

    return () => unsubscribe();
  }, []);

  return children;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <PersistGate>{children}</PersistGate>
    </Provider>
  );
}
