"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clearToken } from "@/lib/api";
import { signOut, useSession, type AppUser } from "@/lib/auth-client";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending } = useSession();
  const [open, setOpen] = useState(false);

  const user = data?.user as unknown as AppUser | undefined;
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";
  const close = () => setOpen(false);
  const cls = (href: string) => (pathname === href ? "active" : "");

  async function handleSignOut() {
    close();
    await signOut();
    clearToken();
    toast.success("You have been signed out.");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="nav">
      <div className="wrap">
        <Link className="logo" href="/" onClick={close}>
          <Image
            src="/images/logo.jpg"
            alt="GlamSlot"
            width={124}
            height={46}
            priority
          />
        </Link>

        <label className="burger" htmlFor="nav-toggle" aria-label="Open menu">
          <i />
          <i />
          <i />
        </label>
        <input
          className="toggle"
          type="checkbox"
          id="nav-toggle"
          checked={open}
          onChange={(e) => setOpen(e.target.checked)}
        />

        <nav className="menu">
          <Link className={cls("/")} href="/" onClick={close}>
            Home
          </Link>
          <Link className={cls("/services")} href="/services" onClick={close}>
            Browse Services
          </Link>

          {!isPending && !user && (
            <>
              <Link className="signin" href="/signin" onClick={close}>
                Sign In
              </Link>
              <Link
                className="btn btn-plum btn-sm"
                href="/signup"
                onClick={close}
              >
                Sign Up
              </Link>
            </>
          )}

          {!isPending && user && (
            <>
              <Link
                className={pathname.startsWith(dashboardHref) ? "active" : ""}
                href={dashboardHref}
                onClick={close}
              >
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-plum btn-sm"
                onClick={handleSignOut}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}