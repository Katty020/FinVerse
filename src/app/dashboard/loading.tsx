export default function DashboardLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-slate-100 p-8 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2">
        <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </main>
  );
}
