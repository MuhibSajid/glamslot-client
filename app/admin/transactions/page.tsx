"use client";

import { useEffect, useState } from "react";
import EmptyState from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { TransactionRow } from "@/lib/types";
import { cn } from "@/lib/utils";

type LoadState = { items: TransactionRow[]; error?: string } | null;

const shortRef = (id: string) => (id.length > 16 ? `${id.slice(0, 8)}…${id.slice(-6)}` : id);

export default function TransactionsPage() {
  const [state, setState] = useState<LoadState>(null);

  useEffect(() => {
    let cancelled = false;
    api<TransactionRow[]>("/api/transactions", { auth: true })
      .then((res) => {
        if (!cancelled) setState({ items: res.data });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ items: [], error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          Transactions
        </h1>
        <p className="text-sm text-muted-foreground">
          Payments recorded from verified Stripe events. These records are read-only.
        </p>
      </div>

      {state.error ? (
        <EmptyState
          title="Could not load transactions"
          text={state.error}
          href="/admin/transactions"
          action="Try again"
        />
      ) : state.items.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          text="Payments will appear here once customers pay for confirmed appointments."
          href="/admin/transactions"
          action="Refresh"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Appointment</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Stripe session</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.items.map((t) => (
                <TableRow key={t._id}>
                  <TableCell>
                    <div className="font-medium">{t.customer?.name || "Deleted user"}</div>
                    <div className="text-xs text-muted-foreground">{t.customer?.email}</div>
                  </TableCell>
                  <TableCell>{t.service?.serviceName || "Deleted service"}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {t.appointmentDate ? formatDate(t.appointmentDate) : "-"}
                    {t.timeSlot && (
                      <div className="text-xs text-muted-foreground">{t.timeSlot}</div>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatPrice(t.amount)}{" "}
                    <span className="text-xs uppercase text-muted-foreground">{t.currency}</span>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs" title={t.stripeSessionId}>
                      {shortRef(t.stripeSessionId)}
                    </code>
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        t.status === "paid"
                          ? "bg-success-foreground text-success"
                          : "bg-destructive/10 text-destructive"
                      )}
                    >
                      {t.status}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(t.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}