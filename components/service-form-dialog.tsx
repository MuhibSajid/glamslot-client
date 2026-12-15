"use client";

import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { CATEGORIES, type Service } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null; // null = add new
  onSaved: (service: Service) => void;
};

type Errors = {
  serviceName?: string;
  category?: string;
  description?: string;
  price?: string;
  duration?: string;
  image?: string;
};

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function ServiceForm({
  service,
  onClose,
  onSaved,
}: {
  service: Service | null;
  onClose: () => void;
  onSaved: (service: Service) => void;
}) {
  const [serviceName, setServiceName] = useState(service?.serviceName ?? "");
  const [category, setCategory] = useState<string>(service?.category ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [price, setPrice] = useState(service ? String(service.price) : "");
  const [duration, setDuration] = useState(service ? String(service.duration) : "");
  const [status, setStatus] = useState<"active" | "inactive">(service?.status ?? "active");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(service?.image ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(picked.type)) {
      setErrors((p) => ({ ...p, image: "Use a PNG, JPG, WEBP or GIF image." }));
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, image: "Image must be smaller than 5 MB." }));
      return;
    }
    if (preview && file) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setErrors((p) => ({ ...p, image: undefined }));
  };

  const validate = () => {
    const next: Errors = {};
    if (!serviceName.trim()) next.serviceName = "Service name is required.";
    if (!category) next.category = "Please choose a category.";
    if (!description.trim()) next.description = "Description is required.";
    const p = Number(price);
    if (!price || !Number.isFinite(p) || p <= 0) next.price = "Price must be a positive number.";
    const d = Number(duration);
    if (!duration || !Number.isFinite(d) || d <= 0) next.duration = "Duration must be a positive number.";
    if (!service && !file) next.image = "Please upload a service image.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSubmitting(true);

    let image = service?.image ?? "";
    if (file) {
      try {
        image = await uploadImage(file);
      } catch (err) {
        toast.error((err as Error).message || "Image upload failed");
        setSubmitting(false);
        return;
      }
    }

    try {
      const res = await api<Service>(service ? `/api/services/${service._id}` : "/api/services", {
        method: service ? "PUT" : "POST",
        auth: true,
        body: {
          serviceName: serviceName.trim(),
          category,
          description: description.trim(),
          price: Number(price),
          duration: Number(duration),
          image,
          status,
        },
      });
      toast.success(service ? "Service updated" : "Service added");
      onSaved(res.data);
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
      setSubmitting(false);
    }
  };

  const error = (msg?: string) => (msg ? <p className="text-sm text-destructive">{msg}</p> : null);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="svc-name">Service name</Label>
        <Input
          id="svc-name"
          value={serviceName}
          maxLength={120}
          onChange={(e) => setServiceName(e.target.value)}
          aria-invalid={!!errors.serviceName}
          className="h-11 rounded-lg bg-background"
        />
        {error(errors.serviceName)}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="svc-category">Category</Label>
        <select
          id="svc-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-invalid={!!errors.category}
          className={selectClass}
        >
          <option value="" disabled>
            Select a category
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {error(errors.category)}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="svc-description">Description</Label>
        <Textarea
          id="svc-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={!!errors.description}
          className="rounded-lg bg-background"
        />
        {error(errors.description)}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="svc-price">Price (USD)</Label>
          <Input
            id="svc-price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-invalid={!!errors.price}
            className="h-11 rounded-lg bg-background"
          />
          {error(errors.price)}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="svc-duration">Duration (minutes)</Label>
          <Input
            id="svc-duration"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            aria-invalid={!!errors.duration}
            className="h-11 rounded-lg bg-background"
          />
          {error(errors.duration)}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="svc-status">Status</Label>
        <select
          id="svc-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
          className={selectClass}
        >
          <option value="active">Active (visible and bookable)</option>
          <option value="inactive">Inactive (hidden from customers)</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Service image</span>
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Service preview" className="size-20 rounded-lg object-cover" />
          ) : (
            <div className="flex size-20 items-center justify-center rounded-lg bg-secondary text-primary">
              <ImagePlus className="size-6" aria-hidden="true" />
            </div>
          )}
          <label
            htmlFor="svc-image"
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-background text-sm font-medium text-primary hover:border-accent focus-within:ring-3 focus-within:ring-ring/50"
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            {preview ? "Change image" : "Choose an image"}
            <input id="svc-image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFile} className="sr-only" />
          </label>
        </div>
        {error(errors.image)}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" disabled={submitting} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting ? "Saving…" : service ? "Save changes" : "Add service"}
        </Button>
      </div>
    </form>
  );
}

export default function ServiceFormDialog({ open, onOpenChange, service, onSaved }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{service ? "Update service" : "Add new service"}</DialogTitle>
          <DialogDescription>
            {service ? "Change the details and save." : "Fill in the details to add a salon service."}
          </DialogDescription>
        </DialogHeader>
        {/* Keyed so every open starts from fresh initial values */}
        {open && (
          <ServiceForm
            key={service?._id ?? "new"}
            service={service}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}