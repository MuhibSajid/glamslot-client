"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/empty-state";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { authClient, type AppUser } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

type Profile = Required<Pick<AppUser, "name" | "email">> & Pick<AppUser, "image" | "phone" | "role">;
type LoadState = { profile?: Profile; error?: string } | null;
type Errors = { name?: string; phone?: string; image?: string };

function Form({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState(profile.image ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const preview =
    mode === "upload" ? (filePreview ?? profile.image ?? null) : /^https?:\/\//.test(imageUrl) ? imageUrl : null;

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
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFile(picked);
    setFilePreview(URL.createObjectURL(picked));
    setErrors((p) => ({ ...p, image: undefined }));
  };

  const validate = () => {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Name must be at least 2 characters.";
    if (phone && !/^\+?[\d\s-]{6,20}$/.test(phone)) next.phone = "Enter a valid phone number.";
    if (mode === "url" && imageUrl && !/^https?:\/\/.+/.test(imageUrl)) next.image = "Enter a valid image URL starting with http(s)://";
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

    let image = profile.image ?? "";
    if (mode === "upload" && file) {
      try {
        image = await uploadImage(file);
      } catch (err) {
        toast.error((err as Error).message || "Image upload failed");
        setSubmitting(false);
        return;
      }
    } else if (mode === "url" && imageUrl) {
      image = imageUrl;
    }

    try {
      const res = await api<Profile>("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: { name: name.trim(), phone: phone.trim(), image },
      });
      // Refresh the session so the navbar and sidebar show the new name and photo straight away
      await authClient.updateUser({ name: res.data.name, image: res.data.image ?? undefined }).catch(() => {});
      onSaved(res.data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-xl flex-col gap-5 rounded-xl border bg-card p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Profile image</span>
          <div className="flex rounded-lg bg-muted p-0.5 text-xs" role="group" aria-label="Profile image source">
            {(["upload", "url"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  setErrors((p) => ({ ...p, image: undefined }));
                }}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium",
                  mode === m ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                )}
              >
                {m === "upload" ? "Upload" : "Image URL"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            {preview && <AvatarImage src={preview} alt="Profile preview" />}
            <AvatarFallback className="bg-secondary text-primary">
              {profile.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {mode === "upload" ? (
            <label
              htmlFor="profile-image"
              className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-background text-sm font-medium text-primary hover:border-accent focus-within:ring-3 focus-within:ring-ring/50"
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {file ? "Change image" : "Choose an image"}
              <input id="profile-image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFile} className="sr-only" />
            </label>
          ) : (
            <div className="relative flex-1">
              <label htmlFor="profile-image-url" className="sr-only">Profile image URL</label>
              <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="profile-image-url"
                type="url"
                placeholder="https://example.com/me.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                aria-invalid={!!errors.image}
                className="h-11 rounded-lg bg-background pl-9"
              />
            </div>
          )}
        </div>
        {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-name">Full name</Label>
        <Input
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          className="h-11 rounded-lg bg-background"
        />
        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-email">Email</Label>
        <Input id="profile-email" value={profile.email} disabled className="h-11 rounded-lg" />
        <p className="text-xs text-muted-foreground">Your email and role cannot be changed here.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-phone">
          Phone <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="profile-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+8801XXXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={!!errors.phone}
          className="h-11 rounded-lg bg-background"
        />
        {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize text-primary">
          {profile.role ?? "customer"}
        </span>
        <Button type="submit" disabled={submitting} className="h-11 rounded-lg">
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

export default function ProfileForm() {
  const [state, setState] = useState<LoadState>(null);

  useEffect(() => {
    let cancelled = false;
    api<Profile>("/api/users/me", { auth: true })
      .then((res) => {
        if (!cancelled) setState({ profile: res.data });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state) return <Skeleton className="h-96 w-full max-w-xl rounded-xl" />;
  if (state.error || !state.profile) {
    return (
      <EmptyState
        title="Could not load your profile"
        text={state.error || "Please try again."}
        href="."
        action="Try again"
      />
    );
  }
  return (
    <Form
      key={state.profile.name + (state.profile.phone ?? "") + (state.profile.image ?? "")}
      profile={state.profile}
      onSaved={(p) => setState({ profile: p })}
    />
  );
}