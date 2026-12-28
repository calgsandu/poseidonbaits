"use client";

import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, LogOut, Package, Shield, User } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";
import { authClient } from "@/lib/auth/client";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function UserMenu({ isAdmin = false }: { isAdmin?: boolean }) {
  const hydrated = useHydrated();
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

  // The session can arrive before React attaches to the page. Show what the
  // server sent until then, or React throws the page away and draws it again.
  if (!hydrated || isPending) {
    return (
      <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/8 lg:flex">
        <LoaderCircle className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/autentificare"
        aria-label="Cont"
        className="hidden items-center justify-center lg:flex"
      >
        <User className="h-5 w-5" />
      </Link>
    );
  }

  const initials = getUserInitials(session.user.name, session.user.email);

  return (
    <div ref={wrapperRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-label="Contul meu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="motion-press flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-2 py-1.5 hover:bg-white/12"
      >
        {session.user.image && !imageBroken ? (
          <Image
            src={session.user.image}
            alt={session.user.name ?? session.user.email}
            className="h-7 w-7 rounded-full object-cover"
            height={28}
            width={28}
            referrerPolicy="no-referrer"
            unoptimized
            onError={() => setImageBroken(true)}
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-secondary)] text-xs font-bold text-[var(--color-primary)]">
            {initials}
          </span>
        )}
      </button>

      {menu.shouldRender && (
        <div
          role="menu"
          data-state={menu.state}
          className="motion-popover absolute right-0 top-[calc(100%+0.75rem)] z-50 w-80 rounded-[2rem] border border-black/8 bg-white p-3 text-[var(--color-primary)] shadow-2xl shadow-black/15"
        >
          <Link
            href="/cont"
            onClick={() => setOpen(false)}
            className="motion-press block rounded-[1.6rem] px-4 py-4 hover:bg-[var(--color-surface)]"
          >
            <p className="text-xs font-semibold text-[var(--color-primary-light)]">
              Cont activ
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold">
                  {getUserDisplayName(session.user.name)}
                </p>
                <p className="truncate text-sm text-[var(--color-text-muted)]">
                  {session.user.email}
                </p>
              </div>
            </div>
          </Link>

          <div className="my-3 h-px bg-black/6" />

          <div className="grid gap-1.5">
            {isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="motion-press flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            ) : null}
            <Link
              href="/cont/comenzi"
              onClick={() => setOpen(false)}
              className="motion-press flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium hover:bg-[var(--color-surface)]"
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
              className="motion-press flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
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
