"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type View = "checking" | "paid" | "processing" | "error";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PaymentResult() {
  const sessionId = useSearchParams().get("session_id");
  const [view, setView] = useState<View>("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    (async () => {
      try {
        const lookup = await api<{ appointmentId: string }>(
          `/api/payments/session/${sessionId}`,
          { auth: true }
        );
        // The webhook may arrive a moment after the redirect, so ask a few times
        for (let i = 0; i < 8; i++) {
          const res = await api<{ paymentStatus: "paid" | "unpaid" }>(
            `/api/payments/status/${lookup.data.appointmentId}`,
            { auth: true }
          );
          if (cancelled) return;
          if (res.data.paymentStatus === "paid") {
            setView("paid");
            return;
          }
          await sleep(2000);
        }
        if (!cancelled) setView("processing");
      } catch (e) {
        if (cancelled) return;
        setError((e as Error).message);
        setView("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const current: View = sessionId ? view : "error";
  const message = sessionId ? error : "No payment session was found.";

  const content = {
    checking: {
      icon: <Loader2 className="size-12 animate-spin text-rose" aria-hidden="true" />,
      title: "Confirming your payment…",
      text: "Please wait a moment. Do not close this page.",
    },
    paid: {
      icon: <CheckCircle2 className="size-12 text-success" aria-hidden="true" />,
      title: "Payment successful",
      text: "Thank you! Your appointment is paid and we look forward to seeing you.",
    },
    processing: {
      icon: <Clock className="size-12 text-rose" aria-hidden="true" />,
      title: "Payment is being processed",
      text: "Your payment went through at Stripe and is waiting for confirmation. It will show as Paid in My Appointments shortly.",
    },
    error: {
      icon: <TriangleAlert className="size-12 text-destructive" aria-hidden="true" />,
      title: "We could not verify the payment",
      text: message || "Something went wrong. Check My Appointments for the latest status.",
    },
  }[current];

  return (
    <div
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center"
      role="status"
      aria-live="polite"
    >
      {content.icon}
      <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">
        {content.title}
      </h1>
      <p className="text-sm text-muted-foreground">{content.text}</p>
      <Button render={<Link href="/dashboard/appointments" />} className="mt-2 h-11 rounded-lg">
        Go to My Appointments
      </Button>
    </div>
  );
}