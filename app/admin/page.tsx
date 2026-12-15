"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, CreditCard, Scissors, UsersRound } from "lucide-react";
import EmptyState from "@/components/empty-state";
import { StatCard, StatsSkeleton } from "@/components/dashboard/stat-card";
import { api } from "@/lib/api";

type Stats = {
  customers: number;
  activeServices: number;
  appointments: number;
  pending: number;
  confirmed: number;
  successfulPayments: number;
  byMonth: number[];
};
type LoadState = { data?: Stats; error?: string } | null;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AdminOverviewPage() {
  const [state, setState] = useState<LoadState>(null);

  useEffect(() => {
    let cancelled = false;
    api<Stats>("/api/stats/admin", { auth: true })
      .then((res) => {
        if (!cancelled) setState({ data: res.data });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const d = state?.data;
  const max = d ? Math.max(1, ...d.byMonth) : 1;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          Admin Overview
        </h1>
        <p className="text-sm text-muted-foreground">A quick look at how the salon is doing.</p>
      </div>

      {!state ? (
        <StatsSkeleton count={6} />
      ) : state.error || !d ? (
        <EmptyState
          title="Could not load statistics"
          text={state.error || "Please try again."}
          href="/admin"
          action="Try again"
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Registered customers" value={d.customers} icon={UsersRound} />
            <StatCard label="Active services" value={d.activeServices} icon={Scissors} tone="rose" />
            <StatCard label="Appointment requests" value={d.appointments} icon={CalendarCheck} />
            <StatCard label="Pending" value={d.pending} icon={Clock} tone="rose" />
            <StatCard label="Confirmed" value={d.confirmed} icon={CheckCircle2} tone="green" />
            <StatCard label="Successful payments" value={d.successfulPayments} icon={CreditCard} tone="green" />
          </div>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-semibold text-plum">Appointments by month ({new Date().getFullYear()})</h2>
            <div
              className="mt-6 flex h-48 items-end gap-2"
              role="img"
              aria-label={`Appointments per month: ${MONTHS.map((m, i) => `${m} ${d.byMonth[i]}`).join(", ")}`}
            >
              {d.byMonth.map((count, i) => (
                <div key={MONTHS[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-xs text-muted-foreground">{count || ""}</span>
                  <div
                    className="w-full rounded-t-md bg-rose"
                    style={{ height: `${(count / max) * 100}%`, minHeight: count ? 4 : 2, opacity: count ? 1 : 0.25 }}
                  />
                  <span className="text-[11px] text-muted-foreground">{MONTHS[i]}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}