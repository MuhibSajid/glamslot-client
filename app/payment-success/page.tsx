import { Suspense } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import PaymentResult from "@/components/payment-result";

export const metadata = { title: "Payment | GlamSlot" };

export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />
      <main>
        <Suspense fallback={null}>
          <PaymentResult />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}