import Link from "next/link";
import { XCircle } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

export const metadata = { title: "Payment cancelled | GlamSlot" };

export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />
      <main>
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
          <XCircle className="size-12 text-destructive" aria-hidden="true" />
          <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
            Payment cancelled
          </h1>
          <p className="text-sm text-muted-foreground">
            No money was taken. Your appointment is still confirmed, so you can pay
            any time from My Appointments.
          </p>
          <Link
            href="/dashboard/appointments"
            className="mt-2 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            Back to My Appointments
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}