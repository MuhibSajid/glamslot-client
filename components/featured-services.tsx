import ServiceCard from "@/components/service-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Service } from "@/lib/types";

async function getFeatured(): Promise<Service[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/services?sort=newest`,
      { cache: "no-store" }
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data as Service[]).slice(0, 6);
  } catch {
    return [];
  }
}

export function FeaturedSkeleton() {
  return (
    <div className="grid3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-95 rounded-[14px]" />
      ))}
    </div>
  );
}

export default async function FeaturedServices() {
  const featured = await getFeatured();

  if (featured.length === 0) {
    return (
      <p className="center" style={{ color: "var(--ink-muted)" }}>
        No services are available right now. Please check back soon.
      </p>
    );
  }

  return (
    <div className="grid3">
      {featured.map((s) => (
        <ServiceCard key={s._id} service={s} />
      ))}
    </div>
  );
}