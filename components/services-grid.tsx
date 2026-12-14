import Link from "next/link";
import EmptyState from "@/components/empty-state";
import ServiceCard from "@/components/service-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Service } from "@/lib/types";

export type ServicesSearchParams = {
  search?: string;
  category?: string;
  sort?: string;
  page?: string;
};

export function GridSkeleton() {
  return (
    <div className="grid3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-95 rounded-[14px]" />
      ))}
    </div>
  );
}

export default async function ServicesGrid({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  const p = await searchParams;
  const page = Math.max(1, Number(p.page) || 1);

  const qs = new URLSearchParams();
  if (p.search) qs.set("search", p.search);
  if (p.category) qs.set("category", p.category);
  if (p.sort) qs.set("sort", p.sort);
  qs.set("page", String(page));

  let services: Service[] = [];
  let pages = 1;
  let failed = false;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/services?${qs.toString()}`,
      { cache: "no-store" }
    );
    if (!res.ok) throw new Error("Request failed");
    const json = await res.json();
    services = json.data as Service[];
    pages = json.pagination?.pages ?? 1;
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <EmptyState
        title="Could not load services"
        text="Please check your connection and try again."
        href="/services"
        action="Try again"
      />
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        title="No services found"
        text="Try a different search or category."
        href="/services"
        action="Clear filters"
      />
    );
  }

  function pageHref(n: number) {
    const next = new URLSearchParams();
    if (p.search) next.set("search", p.search);
    if (p.category) next.set("category", p.category);
    if (p.sort) next.set("sort", p.sort);
    if (n > 1) next.set("page", String(n));
    const query = next.toString();
    return query ? `/services?${query}` : "/services";
  }

  return (
    <>
      <div className="grid3">
        {services.map((s) => (
          <ServiceCard key={s._id} service={s} />
        ))}
      </div>

      {pages > 1 && (
        <div
          className="center"
          style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}
        >
          {page > 1 && (
            <Link className="btn btn-plum btn-sm" href={pageHref(page - 1)}>
              Previous
            </Link>
          )}
          {Array.from({ length: pages }).map((_, i) => (
            <Link
              key={i}
              href={pageHref(i + 1)}
              className={`btn btn-sm ${i + 1 === page ? "btn-rose" : ""}`}
              style={i + 1 === page ? undefined : { border: "1px solid var(--border)" }}
            >
              {i + 1}
            </Link>
          ))}
          {page < pages && (
            <Link className="btn btn-plum btn-sm" href={pageHref(page + 1)}>
              Next
            </Link>
          )}
        </div>
      )}
    </>
  );
}