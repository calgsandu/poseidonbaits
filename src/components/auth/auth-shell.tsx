import Image from "next/image";
import { getAllCatches } from "@/lib/db/queries";

type AuthShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
};

/** The form on one side, one of our own catches on the other. */
export async function AuthShell({ children, title, subtitle, footer }: AuthShellProps) {
  // Logging in must work even when the photo cannot be read.
  const [item] = await getAllCatches().catch(() => []);

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-8 lg:grid-cols-2 lg:gap-16 lg:px-6 lg:pb-20 lg:pt-10">
      <div className="mx-auto w-full max-w-md self-center">
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="mt-3 text-[15px] sm:text-[17px] leading-relaxed">{subtitle}</p>}
        <div className="mt-7">{children}</div>
        {footer && <p className="mt-7 text-[16px]">{footer}</p>}
      </div>

      {item && (
        <figure className="relative hidden min-h-[40rem] overflow-hidden rounded-2xl bg-[var(--color-surface)] lg:block">
          <Image
            src={item.imageUrl}
            alt={[item.fishType, item.weight].filter(Boolean).join(", ") || "Captură"}
            fill
            preload
            sizes="50vw"
            className="object-cover"
          />
          <figcaption className="absolute bottom-4 left-4 flex items-center gap-2 text-[15px] font-bold">
            {item.weight && (
              <span className="font-display rounded-full bg-[var(--color-neon)] px-4 pb-1.5 pt-2 text-2xl uppercase leading-none">
                {item.weight}
              </span>
            )}
            {item.caughtBy && (
              <span className="rounded-full bg-white px-4 py-2">{item.caughtBy}</span>
            )}
          </figcaption>
        </figure>
      )}
    </section>
  );
}
