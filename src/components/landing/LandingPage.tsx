"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, LineChart, WalletCards } from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6 },
};

export function LandingPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_20%_0%,#d9f6ff_0,#f8fffd_45%,#f5f7ff_100%)] text-slate-900">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <div className="text-xl font-bold tracking-tight">FinVerse</div>
        <Link
          href="/dashboard"
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          Enter Dashboard
        </Link>
      </header>

      <section className="mx-auto grid w-full max-w-7xl gap-10 px-6 pb-16 pt-8 lg:grid-cols-2 lg:px-10 lg:pt-16">
        <motion.div {...fadeUp}>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
            Finance Command Center <Sparkles size={14} />
          </p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Understand every dollar,
            <span className="bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent"> instantly.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-600">
            Track balances, study spending patterns, and switch between Viewer and Admin experiences in one polished interface built for clarity.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5"
            >
              Launch App <ArrowRight size={16} />
            </Link>
            <a href="#features" className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700">
              Explore Features
            </a>
          </div>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.75 }} className="relative">
          <div className="absolute -left-6 -top-6 h-28 w-28 rounded-full bg-cyan-200/70 blur-2xl" />
          <div className="absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-blue-200/70 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-6 shadow-2xl backdrop-blur">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-xs uppercase tracking-wide text-emerald-700">Total Balance</p>
                <p className="mt-2 text-2xl font-bold text-emerald-900">$24,980</p>
              </div>
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-xs uppercase tracking-wide text-blue-700">Monthly Income</p>
                <p className="mt-2 text-2xl font-bold text-blue-900">$12,240</p>
              </div>
              <div className="col-span-2 rounded-2xl bg-slate-900 p-5 text-slate-100">
                <p className="text-xs uppercase tracking-wide text-slate-300">Expense Trend</p>
                <div className="mt-3 grid grid-cols-6 gap-2">
                  {[36, 42, 34, 52, 31, 25].map((v) => (
                    <div key={v} className="h-16 rounded-lg bg-white/10">
                      <div style={{ height: `${v}%` }} className="mt-auto h-full rounded-lg bg-cyan-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="features" className="mx-auto w-full max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: WalletCards, title: "Clear Financial Overview", body: "Summary cards surface your balance, income, and expenses at a glance." },
            { icon: LineChart, title: "Smart Visual Insights", body: "Time trends and category breakdowns explain where money moves." },
            { icon: ShieldCheck, title: "Role-Based Experience", body: "Switch roles instantly. Viewer reads. Admin manages transactions." },
          ].map((item) => (
            <motion.article
              key={item.title}
              {...fadeUp}
              className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur"
            >
              <item.icon className="mb-4 text-cyan-600" size={22} />
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mx-auto mb-20 w-full max-w-7xl px-6 lg:px-10">
        <div className="rounded-3xl bg-slate-900 p-10 text-white">
          <h2 className="text-3xl font-bold">Ready to build financial clarity?</h2>
          <p className="mt-3 max-w-2xl text-slate-300">
            Start with a premium dashboard experience featuring insights, filtering, role simulation, and polished interactions.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-900 transition hover:bg-cyan-300"
          >
            Go to Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
