"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Tag } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/empty-state";
import AppointmentForm from "@/components/appointment-form";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useSession, type AppUser } from "@/lib/auth-client";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Service } from "@/lib/types";

function DetailsSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      <Skeleton className="aspect-4/3 w-full rounded-xl" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function ServiceDetails({ id }: { id: string }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [state, setState] = useState<{ id: string; service?: Service; error?: string } | null>(null);

  const user = session?.user as AppUser | undefined;
  const signedIn = !!session;

  // Results belong to the id they were loaded for, so no setState is needed to reset them
  const loading = signedIn && state?.id !== id;
  const service = state?.id === id ? state.service : undefined;
  const error = state?.id === id ? state.error : undefined;

  // Private page: send visitors to Sign In
  useEffect(() => {
    if (!isPending && !signedIn) {
      toast.info("Please sign in to view service details.");
      router.replace("/signin");
    }
  }, [isPending, signedIn, router]);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    api<Service>(`/api/services/${id}`, { auth: true })
      .then((res) => {
        if (!cancelled) setState({ id, service: res.data });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ id, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id, signedIn]);

  if (isPending || !signedIn || loading) return <DetailsSkeleton />;

  if (error || !service) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <EmptyState
          title="Service not found"
          text={error || "This service does not exist or is no longer available."}
          href="/services"
          action="Back to services"
        />
      </div>
    );
  }

  const isActive = service.status === "active";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={service.image}
        alt={service.serviceName}
        className="aspect-4/3 w-full rounded-xl object-cover"
      />

      <div className="flex flex-col gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-medium text-plum">
            <Tag className="size-3.5" aria-hidden="true" />
            {service.category}
          </span>
          <h1 className="mt-3 font-(family-name:--font-poppins) text-3xl font-semibold text-plum">
            {service.serviceName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <span className="text-2xl font-semibold text-rose">
            {formatPrice(service.price)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="size-4" aria-hidden="true" />
            {formatDuration(service.duration)}
          </span>
        </div>

        <p className="leading-relaxed text-muted-foreground">{service.description}</p>

        {!isActive ? (
          <div className="rounded-xl border bg-muted p-5 text-sm text-muted-foreground">
            This service is currently unavailable for booking.
          </div>
        ) : user?.role === "admin" ? (
          <div className="rounded-xl border bg-muted p-5 text-sm text-muted-foreground">
            You are signed in as an admin. Only customers can book appointments.
          </div>
        ) : (
          <AppointmentForm service={service} />
        )}
      </div>
    </div>
  );
}