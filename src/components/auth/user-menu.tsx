"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut, Package, Shield, User } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";
import { authClient } from "@/lib/auth/client";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";

export function UserMenu({ isAdmin = false }: { isAdmin?: boolean }) {
  const { data: session, isPending } = authClient.useSession();
  const [isSigningOut, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const menu = useAnimatedDisclosure(open, 240);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // While the session loads the plain icon stays, so the header never jumps.
  if (isPending || !session?.user) {
    return (
      <Link
        href="/autentificare"
        aria-label="Intră în cont"
        className="motion-press hidden h-11 w-11 items-center justify-center rounded-full hover:text-[var(--color-secondary)] lg:flex"
      >
        <User className="h-[22px] w-[22px]" />
      </Link>
    );
  }

  const initials = getUserInitials(session.user.name, session.user.email);

  return (
    <div ref={wrapperRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        aria-label="Contul meu"
        className="motion-press flex h-11 w-11 items-center justify-center rounded-full"
      >
        {session.user.image && !imageBroken ? (
          <Image
            src={session.user.image}
            alt={session.user.name ?? session.user.email}
            className="h-8 w-8 rounded-full object-cover ring-2 ring-white/30"
            height={32}
            width={32}
            referrerPolicy="no-referrer"
            unoptimized
            onError={() => setImageBroken(true)}
          />
        ) : (
          <span className="font-display flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-secondary)] pt-0.5 text-base leading-none text-[var(--color-primary-dark)]">
            {initials}
          </span>
        )}
      </button>

      {menu.shouldRender && (
        <div
          role="menu"
          data-state={menu.state}
          className="motion-popover absolute right-0 top-[calc(100%+0.5rem)] z-50 w-72 rounded-2xl bg-white p-2 text-[var(--color-primary)] shadow-2xl shadow-black/35"
        >
          <Link
            href="/cont"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--water-sky)]"
          >
            <span className="block truncate font-bold">
              {getUserDisplayName(session.user.name)}
            </span>
            <span className="block truncate text-sm text-[var(--color-text-muted)]">
              {session.user.email}
            </span>
          </Link>

          <div className="mx-3 my-1.5 h-px bg-[var(--color-primary)]/10" />

          <div className="grid">
            {isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold transition-colors hover:bg-[var(--water-sky)]"
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            ) : null}
            <Link
              href="/cont/comenzi"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold transition-colors hover:bg-[var(--water-sky)]"
            >
              <Package className="h-4 w-4" />
              Comenzile mele
            </Link>
            <button
              type="button"
              onClick={() =>
                startTransition(async () => {
                  setOpen(false);
                  try {
                    await authClient.signOut();
                  } catch (error) {
                    console.error("signOut failed", error);
                  }
                  // Hard navigation: clean anonymous reload, never throws into
                  // a React error boundary.
                  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                  window.location.assign("/autentificare?loggedOut=1");
                })
              }
              disabled={isSigningOut}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-[15px] font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <LogOut className="h-4 w-4" />
              {isSigningOut ? "Se închide sesiunea..." : "Ieșire din cont"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
