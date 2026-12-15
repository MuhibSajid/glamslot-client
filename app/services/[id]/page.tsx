import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ServiceDetails from "@/components/service-details";

export const metadata = {
  title: "Service Details | GlamSlot",
};

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <Navbar />
      <main>
        <ServiceDetails id={id} />
      </main>
      <Footer />
    </>
  );
}