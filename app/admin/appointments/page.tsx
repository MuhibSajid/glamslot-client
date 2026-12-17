"use client";

import { useEffect, useState } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type LoadState = { items: Appointment[]; error?: string } | null;
type Filter = "all" | AppointmentStatus;
type Action = { type: "confirm" | "cancel"; appt: Appointment };

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminAppointmentsPage() {
  const [state, setState] = useState<LoadState>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [details, setDetails] = useState<Appointment | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<Appointment[]>("/api/appointments", { auth: true })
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

  const runAction = async () => {
    if (!action) return;
    const { type, appt } = action;
    setWorking(true);
    try {
      await api(
        `/api/appointments/${appt._id}/${type === "confirm" ? "confirm" : "admin-cancel"}`,
        { method: "PATCH", auth: true }
      );
      const status: AppointmentStatus = type === "confirm" ? "confirmed" : "cancelled";
      setState((s) =>
        s ? { ...s, items: s.items.map((a) => (a._id === appt._id ? { ...a, status } : a)) } : s
      );
      toast.success(type === "confirm" ? "Appointment confirmed" : "Appointment cancelled");
      setAction(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (!state) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  const items = filter === "all" ? state.items : state.items.filter((a) => a.status === filter);
  const count = (f: Filter) =>
    f === "all" ? state.items.length : state.items.filter((a) => a.status === f).length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          Manage Appointments
        </h1>
        <p className="text-sm text-muted-foreground">
          Review requests, then confirm or cancel them. Customers can pay once confirmed.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              filter === f.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background text-plum hover:border-rose"
            )}
          >
            {f.label} ({count(f.value)})
          </button>
        ))}
      </div>

      {state.error ? (
        <EmptyState
          title="Could not load appointments"
          text={state.error}
          href="/admin/appointments"
          action="Try again"
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No appointments here"
          text="Nothing matches this filter yet."
          href="/admin/appointments"
          action="Show all"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date &amp; time</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((a) => (
                <TableRow key={a._id}>
                  <TableCell>
                    <div className="font-medium">{a.customer?.name || "Deleted user"}</div>
                    <div className="text-xs text-muted-foreground">{a.customer?.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{a.service?.serviceName || "Deleted service"}</div>
                    <div className="text-xs text-muted-foreground">{a.service?.category}</div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(a.appointmentDate)}
                    <div className="text-xs text-muted-foreground">{a.timeSlot}</div>
                  </TableCell>
                  <TableCell>{formatPrice(a.servicePrice)}</TableCell>
                  <TableCell>
                    <StatusBadge status={a.status} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={a.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDetails(a)}>
                        Details
                      </Button>
                      {a.status === "pending" && (
                        <Button size="sm" onClick={() => setAction({ type: "confirm", appt: a })}>
                          Confirm
                        </Button>
                      )}
                      {(a.status === "pending" || a.status === "confirmed") &&
                        a.paymentStatus !== "paid" && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setAction({ type: "cancel", appt: a })}
                          >
                            Cancel
                          </Button>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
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
                <dt className="text-muted-foreground">Customer</dt>
                <dd>{details.customer?.name || "Deleted user"}</dd>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="break-all">{details.customer?.email || "-"}</dd>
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
                <dt className="text-muted-foreground">Customer message</dt>
                <dd>{details.message || "None"}</dd>
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm / cancel */}
      <ConfirmDialog
        open={!!action}
        onOpenChange={(o) => !o && setAction(null)}
        title={action?.type === "confirm" ? "Confirm this appointment?" : "Cancel this appointment?"}
        description={
          action?.type === "confirm"
            ? "The customer will be able to pay for this appointment."
            : "The appointment will be cancelled and the time slot released."
        }
        confirmLabel={action?.type === "confirm" ? "Yes, confirm" : "Yes, cancel appointment"}
        destructive={action?.type === "cancel"}
        loading={working}
        onConfirm={runAction}
      />
    </div>
  );
}