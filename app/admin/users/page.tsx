"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/confirm-dialog";
import EmptyState from "@/components/empty-state";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { formatDate } from "@/lib/format";
import type { UserRow } from "@/lib/types";
import { cn } from "@/lib/utils";

type LoadState = { items: UserRow[]; error?: string } | null;

function UserAvatar({ user, className }: { user: UserRow; className?: string }) {
  return (
    <Avatar className={className}>
      {user.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback className="bg-secondary text-primary">
        {user.name?.charAt(0).toUpperCase() || "?"}
      </AvatarFallback>
    </Avatar>
  );
}

function BlockedBadge({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
        blocked ? "bg-destructive/10 text-destructive" : "bg-success-foreground text-success"
      )}
    >
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

export default function ManageUsersPage() {
  const [state, setState] = useState<LoadState>(null);
  const [details, setDetails] = useState<UserRow | null>(null);
  const [target, setTarget] = useState<UserRow | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<UserRow[]>("/api/users", { auth: true })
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

  const confirmToggle = async () => {
    if (!target) return;
    const block = !target.isBlocked;
    setWorking(true);
    try {
      await api(`/api/users/${target._id}/${block ? "block" : "unblock"}`, {
        method: "PATCH",
        auth: true,
      });
      setState((s) =>
        s
          ? { ...s, items: s.items.map((u) => (u._id === target._id ? { ...u, isBlocked: block } : u)) }
          : s
      );
      toast.success(block ? "User blocked" : "User unblocked");
      setTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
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
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
          Manage Users
        </h1>
        <p className="text-sm text-muted-foreground">
          Blocked customers cannot use any protected feature of the platform.
        </p>
      </div>

      {state.error ? (
        <EmptyState
          title="Could not load users"
          text={state.error}
          href="/admin/users"
          action="Try again"
        />
      ) : state.items.length === 0 ? (
        <EmptyState
          title="No customers yet"
          text="Registered customers will appear here."
          href="/admin/users"
          action="Refresh"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.items.map((u) => (
                <TableRow key={u._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} className="size-9" />
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {u.createdAt ? formatDate(u.createdAt) : "-"}
                  </TableCell>
                  <TableCell>
                    <BlockedBadge blocked={u.isBlocked} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDetails(u)}>
                        Details
                      </Button>
                      <Button
                        variant={u.isBlocked ? "default" : "destructive"}
                        size="sm"
                        onClick={() => setTarget(u)}
                      >
                        {u.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!details} onOpenChange={(o) => !o && setDetails(null)}>
        <DialogContent>
          {details && (
            <>
              <DialogHeader>
                <DialogTitle>{details.name}</DialogTitle>
                <DialogDescription>Customer account</DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-4">
                <UserAvatar user={details} className="size-16" />
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="break-all">{details.email}</dd>
                  <dt className="text-muted-foreground">Joined</dt>
                  <dd>{details.createdAt ? formatDate(details.createdAt) : "-"}</dd>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd><BlockedBadge blocked={details.isBlocked} /></dd>
                </dl>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title={target?.isBlocked ? "Unblock this user?" : "Block this user?"}
        description={
          target?.isBlocked
            ? `${target?.name} will be able to sign in and use the platform again.`
            : `${target?.name} will lose access to all protected features, including bookings and payments.`
        }
        confirmLabel={target?.isBlocked ? "Yes, unblock" : "Yes, block"}
        destructive={!target?.isBlocked}
        loading={working}
        onConfirm={confirmToggle}
      />
    </div>
  );
}