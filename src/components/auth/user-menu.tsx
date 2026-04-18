"use client";

import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, LogOut, Package, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { authClient } from "@/lib/auth/client";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";

export function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isSigningOut, startTransition] = useTransition();

  if (isPending) {
    return (
      <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/8 sm:flex">
        <LoaderCircle className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <Link href="/autentificare" aria-label="Cont" className="hidden sm:block">
        <User className="h-5 w-5" />
      </Link>
    );
  }

  const initials = getUserInitials(session.user.name, session.user.email);

  return (
    <details className="relative hidden sm:block">
      <summary className="flex list-none cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/8 px-2 py-1.5 transition hover:bg-white/12">
        {session.user.image ? (
          <Image
            src={session.user.image}
            alt={session.user.name ?? session.user.email}
            className="h-7 w-7 rounded-full object-cover"
            height={28}
            width={28}
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-secondary)] text-xs font-bold text-[var(--color-primary)]">
            {initials}
          </span>
        )}
      </summary>

      <div className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-80 rounded-[2rem] border border-black/8 bg-white p-3 text-[var(--color-primary)] shadow-2xl shadow-black/15">
        <Link
          href="/cont"
          className="block rounded-[1.6rem] bg-[linear-gradient(145deg,#f5f8fc,#eef3f8)] px-4 py-4 transition hover:bg-[linear-gradient(145deg,#eef5fc,#e7f0f9)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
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
          <Link
            href="/cont/comenzi"
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition hover:bg-[var(--color-surface)]"
          >
            <Package className="h-4 w-4" />
            Comenzile mele
          </Link>
          <button
            type="button"
            onClick={() =>
              startTransition(async () => {
                await authClient.signOut();
                router.replace("/autentificare?loggedOut=1");
                router.refresh();
              })
            }
            disabled={isSigningOut}
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <LogOut className="h-4 w-4" />
            {isSigningOut ? "Se închide sesiunea..." : "Ieșire din cont"}
          </button>
        </div>
      </div>
    </details>
  );
}
