"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/types";

export default function ServicesToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");

  function update(next: Record<string, string>) {
    const qs = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (value) qs.set(key, value);
      else qs.delete(key);
    });
    qs.delete("page");
    const query = qs.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if ((params.get("search") ?? "") !== search.trim()) {
        update({ search: search.trim() });
      }
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const hasFilters =
    params.get("search") || params.get("category") || params.get("sort");

  return (
    <div className="toolbar">
      <input
        type="search"
        placeholder="Search services by name..."
        aria-label="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        aria-label="Category"
        value={params.get("category") ?? ""}
        onChange={(e) => update({ category: e.target.value })}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        aria-label="Sort"
        value={params.get("sort") ?? ""}
        onChange={(e) => update({ sort: e.target.value })}
      >
        <option value="">Newest first</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
      </select>
      {hasFilters && (
        <button
          type="button"
          className="btn btn-sm"
          style={{ border: "1px solid var(--border)", height: 46 }}
          onClick={() => {
            setSearch("");
            router.replace(pathname);
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}