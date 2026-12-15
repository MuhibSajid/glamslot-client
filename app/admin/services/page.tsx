"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/confirm-dialog";
import EmptyState from "@/components/empty-state";
import ServiceFormDialog from "@/components/service-form-dialog";
import { Button } from "@/components/ui/button";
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
import { formatDuration, formatPrice } from "@/lib/format";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

type LoadState = { items: Service[]; error?: string } | null;

export default function ManageServicesPage() {
  const [state, setState] = useState<LoadState>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<Service[]>("/api/services?all=true&limit=100", { auth: true })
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

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (s: Service) => {
    setEditing(s);
    setFormOpen(true);
  };

  const handleSaved = (saved: Service) =>
    setState((s) => {
      if (!s) return s;
      const exists = s.items.some((i) => i._id === saved._id);
      return {
        ...s,
        items: exists ? s.items.map((i) => (i._id === saved._id ? saved : i)) : [saved, ...s.items],
      };
    });

  const toggle = async (service: Service) => {
    setTogglingId(service._id);
    try {
      const res = await api<Service>(`/api/services/${service._id}/status`, {
        method: "PATCH",
        auth: true,
      });
      handleSaved(res.data);
      toast.success(res.data.status === "active" ? "Service activated" : "Service deactivated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/services/${toDelete._id}`, { method: "DELETE", auth: true });
      setState((s) => (s ? { ...s, items: s.items.filter((i) => i._id !== toDelete._id) } : s));
      toast.success("Service deleted");
      setToDelete(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
            Manage Services
          </h1>
          <p className="text-sm text-muted-foreground">
            Only active services are shown to customers and can be booked.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus aria-hidden="true" />
          Add service
        </Button>
      </div>

      {state.error ? (
        <EmptyState
          title="Could not load services"
          text={state.error}
          href="/admin/services"
          action="Try again"
        />
      ) : state.items.length === 0 ? (
        <EmptyState
          title="No services yet"
          text="Add your first salon service to get started."
          href="/admin/services"
          action="Refresh"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.items.map((s) => (
                <TableRow key={s._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.image} alt="" className="size-12 rounded-md object-cover" />
                      <span className="font-medium">{s.serviceName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{s.category}</TableCell>
                  <TableCell>{formatPrice(s.price)}</TableCell>
                  <TableCell>{formatDuration(s.duration)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                        s.status === "active"
                          ? "bg-success-foreground text-success"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {s.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={togglingId === s._id}
                        onClick={() => toggle(s)}
                      >
                        <Power aria-hidden="true" />
                        {s.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(s)}>
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => setToDelete(s)}>
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ServiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        service={editing}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this service?"
        description={`"${toDelete?.serviceName ?? ""}" will be removed permanently. Services with active appointments cannot be deleted; deactivate them instead.`}
        confirmLabel="Yes, delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}