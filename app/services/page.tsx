import { Suspense } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ServicesToolbar from "@/components/services-toolbar";
import ServicesGrid, {
  GridSkeleton,
  type ServicesSearchParams,
} from "@/components/services-grid";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Services | GlamSlot",
  description: "Browse salon services, compare prices and book your slot.",
};

export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  return (
    <>
      <Navbar />
      <main>
        <section className="bg-blush">
          <div className="mx-auto max-w-6xl px-4 py-10 text-center">
            <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-semibold text-plum">
              Our Services
            </h1>
            <p className="mt-2 text-sm text-plum/70">
              Find the perfect treatment, then pick the slot that suits you.
            </p>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-6xl px-4 py-8">
            <Suspense fallback={<Skeleton className="h-12 w-full rounded-lg" />}>
              <ServicesToolbar />
            </Suspense>

            <div className="mt-8">
              <Suspense fallback={<GridSkeleton />}>
                <ServicesGrid searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
