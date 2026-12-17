"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { clearToken } from "@/lib/api";
import { signOut, useSession, type AppUser } from "@/lib/auth-client";

const initialsOf = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending } = useSession();
  const [open, setOpen] = useState(false); // mobile menu
  const [ddOpen, setDdOpen] = useState(false); // user dropdown
  const ddRef = useRef<HTMLDivElement>(null);

  const user = data?.user as unknown as AppUser | undefined;
  const isAdmin = user?.role === "admin";
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";
  const profileHref = isAdmin ? "/admin/profile" : "/dashboard/profile";
  const close = () => {
    setOpen(false);
    setDdOpen(false);
  };
  const cls = (href: string) => (pathname === href ? "active" : "");

  // close the dropdown on outside click or Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDdOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDdOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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
          <Image src="/images/logo.jpg" alt="GlamSlot" width={124} height={46} priority />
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
              <Link className="btn btn-plum btn-sm" href="/signup" onClick={close}>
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

              <div className="user" ref={ddRef}>
                <button
                  type="button"
                  className="user-btn"
                  aria-haspopup="menu"
                  aria-expanded={ddOpen}
                  onClick={() => setDdOpen((v) => !v)}
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="av-sm" src={user.image} alt="" />
                  ) : (
                    <span className="av-sm">{initialsOf(user.name)}</span>
                  )}
                  <span className="user-name">{user.name}</span>
                  <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {ddOpen && (
                  <div className="user-dd" role="menu">
                    <div className="ud-head">
                      <b>{user.name}</b>
                      <small>{user.email}</small>
                      <span className="ud-role">{isAdmin ? "Admin" : "Customer"}</span>
                    </div>
                    <Link href={dashboardHref} role="menuitem" onClick={close}>
                      Dashboard
                    </Link>
                    <Link href={profileHref} role="menuitem" onClick={close}>
                      My Profile
                    </Link>
                    <button type="button" role="menuitem" className="ud-out" onClick={handleSignOut}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

// Suspense is required: usePathname() is runtime data (Cache Components).
// The fallback renders the same header + logo, so there is no layout jump.
export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="nav">
          <div className="wrap">
            <Link className="logo" href="/">
              <Image src="/images/logo.jpg" alt="GlamSlot" width={124} height={46} priority />
            </Link>
          </div>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}