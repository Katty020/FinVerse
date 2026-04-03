"use client";

import dynamic from "next/dynamic";

const DashboardPage = dynamic(
  () => import("@/components/dashboard/DashboardPage").then((mod) => mod.DashboardPage),
  {
    ssr: false,
    loading: () => (
      <main className="min-h-screen bg-[radial-gradient(circle_at_10%_0%,#e0f7ff_0,#f8fbff_45%,#f5f6fa_100%)] px-4 py-6 dark:bg-[radial-gradient(circle_at_10%_0%,#0f172a_0,#050816_50%,#02030a_100%)] md:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-4 md:grid-cols-2">
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
        </div>
      </main>
    ),
  },
);

export function DashboardClient() {
  return <DashboardPage />;
}
