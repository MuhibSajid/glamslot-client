"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, XCircle } from "lucide-react";
import EmptyState from "@/components/empty-state";
import { StatCard, StatsSkeleton } from "@/components/dashboard/stat-card";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

type Stats = { total: number; pending: number; confirmed: number; cancelled: number };
type LoadState = { data?: Stats; error?: string } | null;

export default function CustomerOverviewPage() {
  const { data: session } = useSession();
  const [state, setState] = useState<LoadState>(null);

  useEffect(() => {
    let cancelled = false;
    api<Stats>("/api/stats/customer", { auth: true })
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

  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        </h1>
        <p className="text-sm text-muted-foreground">Here is a summary of your appointment requests.</p>
      </div>

      {!state ? (
        <StatsSkeleton count={4} />
      ) : state.error || !state.data ? (
        <EmptyState
          title="Could not load your summary"
          text={state.error || "Please try again."}
          href="/dashboard"
          action="Try again"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total requests" value={state.data.total} icon={CalendarCheck} />
          <StatCard label="Pending" value={state.data.pending} icon={Clock} tone="rose" />
          <StatCard label="Confirmed" value={state.data.confirmed} icon={CheckCircle2} tone="green" />
          <StatCard label="Cancelled" value={state.data.cancelled} icon={XCircle} tone="red" />
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/services"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80"
        >
          Book a service
        </Link>
        <Link
          href="/dashboard/appointments"
          className="inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium text-plum hover:border-rose"
        >
          View my appointments
        </Link>
      </div>
    </div>
  );
}