"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteBlogPost } from "@/actions/blog";

type Props = {
  id: string;
  title: string;
};

export function BlogRowActions({ id, title }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onDelete() {
    if (!confirm(`Ștergi articolul „${title}"?`)) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteBlogPost(id);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-end gap-3">
      <Link
        href={`/admin/blog/${id}`}
        className="text-[15px] font-semibold text-[var(--color-primary-light)] hover:underline"
      >
        Editează
      </Link>
      <button
        type="button"
        onClick={onDelete}
        disabled={pending}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
        aria-label="Șterge articol"
        title={error ?? "Șterge articol"}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
