import { Suspense } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ServiceDetails from "@/components/service-details";

export const metadata = {
  title: "Service Details | GlamSlot",
};

async function ServiceDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceDetails id={id} />;
}

export default function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <Navbar />
      <main>
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-center text-muted-foreground">
              Loading service details...
            </div>
          }
        >
          <ServiceDetailsContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}