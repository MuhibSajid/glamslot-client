"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Service, SlotInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AppointmentForm({ service }: { service: Service }) {
  const router = useRouter();
  const today = format(new Date(), "yyyy-MM-dd");

  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ key: string; slots: SlotInfo[] } | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [errors, setErrors] = useState<{ date?: string; slot?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // Each (date, refresh) pair is one request; slots belong to the key they were loaded for
  const key = `${date}|${refresh}`;
  const loadingSlots = !!date && result?.key !== key;
  const slots = result?.key === key ? result.slots : [];

  // Load which slots are free whenever the date changes
  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    api<SlotInfo[]>(
      `/api/appointments/slots?serviceId=${service._id}&date=${date}`,
      { auth: true }
    )
      .then((res) => {
        if (!cancelled) setResult({ key, slots: res.data });
      })
      .catch((e: Error) => {
        if (cancelled) return;
        toast.error(e.message);
        setResult({ key, slots: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [date, key, service._id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!date) next.date = "Please choose a date.";
    else if (date < today) next.date = "Date cannot be in the past.";
    if (!slot) next.slot = "Please choose a time slot.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api("/api/appointments", {
        method: "POST",
        auth: true,
        body: {
          serviceId: service._id,
          appointmentDate: date,
          timeSlot: slot,
          message: message.trim(),
        },
      });
      toast.success("Appointment requested!", {
        description: "You can pay once the salon confirms it.",
      });
      router.push("/dashboard/appointments");
    } catch (err) {
      toast.error((err as Error).message);
      // Slot may have just been taken: reload availability
      setSlot("");
      setRefresh((n) => n + 1);
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-xl border bg-card p-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-plum">Request an appointment</h2>
        <p className="text-sm text-muted-foreground">
          Price: {formatPrice(service.price)}. You pay after the salon confirms.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="appt-date">Appointment date</Label>
        <Input
          id="appt-date"
          type="date"
          min={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setSlot("");
            setErrors((p) => ({ ...p, date: undefined }));
          }}
          aria-invalid={!!errors.date}
          className="h-11 rounded-lg bg-background"
        />
        {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label>Time slot</Label>
        {!date ? (
          <p className="text-sm text-muted-foreground">Choose a date to see available slots.</p>
        ) : loadingSlots ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Checking availability…
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Time slots">
            {slots.map((s) => (
              <button
                key={s.slot}
                type="button"
                disabled={!s.available}
                aria-pressed={slot === s.slot}
                onClick={() => {
                  setSlot(s.slot);
                  setErrors((p) => ({ ...p, slot: undefined }));
                }}
                className={cn(
                  "h-10 rounded-lg border text-sm font-medium transition-colors",
                  slot === s.slot
                    ? "border-plum bg-plum text-white"
                    : "bg-background text-plum hover:border-rose",
                  !s.available && "cursor-not-allowed bg-muted text-muted-foreground line-through opacity-60 hover:border-border"
                )}
              >
                {s.slot}
              </button>
            ))}
          </div>
        )}
        {errors.slot && <p className="text-sm text-destructive">{errors.slot}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="appt-message">
          Additional message <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="appt-message"
          rows={3}
          maxLength={300}
          placeholder="Anything the salon should know?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="rounded-lg bg-background"
        />
      </div>

      <Button type="submit" disabled={submitting} className="h-11 rounded-lg text-base">
        {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {submitting ? "Sending request…" : "Request Appointment"}
      </Button>
    </form>
  );
}