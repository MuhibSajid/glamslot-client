"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/confirm-dialog";
import EmptyState from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import type { Appointment } from "@/lib/types";

type LoadState = { items: Appointment[]; error?: string } | null;

export default function MyAppointmentsPage() {
  const [state, setState] = useState<LoadState>(null);
  const [details, setDetails] = useState<Appointment | null>(null);
  const [toCancel, setToCancel] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<Appointment[]>("/api/appointments/mine", { auth: true })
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

  const updateItem = (id: string, patch: Partial<Appointment>) =>
    setState((s) =>
      s ? { ...s, items: s.items.map((a) => (a._id === id ? { ...a, ...patch } : a)) } : s
    );

  const confirmCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    try {
      await api(`/api/appointments/${toCancel._id}/cancel`, { method: "PATCH", auth: true });
      updateItem(toCancel._id, { status: "cancelled" });
      toast.success("Appointment request cancelled");
      setToCancel(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCancelling(false);
    }
  };

  const payNow = async (appt: Appointment) => {
    setPayingId(appt._id);
    try {
      const res = (await api(`/api/payments/checkout/${appt._id}`, {
        method: "POST",
        auth: true,
      })) as unknown as { url?: string };
      if (!res.url) throw new Error("Could not start checkout. Please try again.");
            window.location.assign(res.url); // Stripe Checkout
    } catch (e) {
      toast.error((e as Error).message);
      setPayingId(null);
    }
  };

  if (!state) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-56" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          My Appointments
        </h1>
        <p className="text-sm text-muted-foreground">
          Track your requests. You can pay once the salon confirms an appointment.
        </p>
      </div>

      {state.error ? (
        <EmptyState
          title="Could not load appointments"
          text={state.error}
          href="/dashboard/appointments"
          action="Try again"
        />
      ) : state.items.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          text="Browse our services and request your first appointment."
          href="/services"
          action="Browse services"
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {state.items.map((a) => {
            const canCancel = a.status === "pending";
            const canPay = a.status === "confirmed" && a.paymentStatus === "unpaid";
            return (
              <li
                key={a._id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.service?.image || "/placeholder.svg"}
                  alt={a.service?.serviceName || "Service"}
                  className="h-28 w-full rounded-lg object-cover sm:size-28 sm:shrink-0"
                />

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div>
                    <h2 className="truncate font-semibold text-plum">
                      {a.service?.serviceName || "Service no longer available"}
                    </h2>
                    {a.service?.category && (
                      <p className="text-xs text-muted-foreground">{a.service.category}</p>
                    )}
                  </div>
                  <p className="flex items-center gap-1.5 text-sm">
                    <CalendarClock className="size-4 text-rose" aria-hidden="true" />
                    {formatDate(a.appointmentDate)} at {a.timeSlot}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-rose">{formatPrice(a.servicePrice)}</span>
                    <StatusBadge status={a.status} />
                    <StatusBadge status={a.paymentStatus} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Requested on {formatDate(a.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 sm:w-36 sm:flex-col">
                  <Button variant="outline" size="sm" onClick={() => setDetails(a)}>
                    View Details
                  </Button>
                  {canPay && (
                    <Button size="sm" disabled={payingId === a._id} onClick={() => payNow(a)}>
                      {payingId === a._id ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <CreditCard aria-hidden="true" />
                      )}
                      {payingId === a._id ? "Redirecting…" : "Pay Now"}
                    </Button>
                  )}
                  {canCancel && (
                    <Button variant="destructive" size="sm" onClick={() => setToCancel(a)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Details */}
      <Dialog open={!!details} onOpenChange={(o) => !o && setDetails(null)}>
        <DialogContent>
          {details && (
            <>
              <DialogHeader>
                <DialogTitle>{details.service?.serviceName || "Appointment"}</DialogTitle>
                <DialogDescription>{details.service?.category}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Date</dt>
                <dd>{formatDate(details.appointmentDate)}</dd>
                <dt className="text-muted-foreground">Time</dt>
                <dd>{details.timeSlot}</dd>
                {details.service?.duration && (
                  <>
                    <dt className="text-muted-foreground">Duration</dt>
                    <dd>{formatDuration(details.service.duration)}</dd>
                  </>
                )}
                <dt className="text-muted-foreground">Price</dt>
                <dd>{formatPrice(details.servicePrice)}</dd>
                <dt className="text-muted-foreground">Status</dt>
                <dd><StatusBadge status={details.status} /></dd>
                <dt className="text-muted-foreground">Payment</dt>
                <dd><StatusBadge status={details.paymentStatus} /></dd>
                <dt className="text-muted-foreground">Requested</dt>
                <dd>{formatDate(details.createdAt)}</dd>
                <dt className="text-muted-foreground">Your message</dt>
                <dd>{details.message || "None"}</dd>
              </dl>
              {details.service && (
                <Link
                  href={`/services/${details.serviceId}`}
                  className="text-sm font-medium text-primary hover:text-accent"
                >
                  View service
                </Link>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel confirmation */}
      <ConfirmDialog
        open={!!toCancel}
        onOpenChange={(o) => !o && setToCancel(null)}
        title="Cancel this request?"
        description="This pending appointment request will be cancelled and the time slot released."
        confirmLabel="Yes, cancel request"
        destructive
        loading={cancelling}
        onConfirm={confirmCancel}
      />
    </div>
  );
}