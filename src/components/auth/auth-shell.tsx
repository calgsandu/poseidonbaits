import Image from "next/image";
import { Wave } from "@/components/ui/wave";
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
    <section className="grid pb-24 lg:min-h-[42rem] lg:grid-cols-2 lg:pb-0">
      <div className="flex justify-center px-4 pt-10 lg:justify-end lg:px-16 lg:pb-40 lg:pt-24">
        <div className="w-full max-w-md">
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="mt-3 text-[17px] leading-relaxed">{subtitle}</p>}
          <div className="mt-7">{children}</div>
          {footer && <p className="mt-7 text-[16px]">{footer}</p>}
        </div>
      </div>

      {item && (
        <figure className="relative hidden overflow-hidden bg-[var(--water-mid)] lg:block">
          <Image
            src={item.imageUrl}
            alt={[item.fishType, item.weight].filter(Boolean).join(", ") || "Captură"}
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-[var(--water-top)] to-[var(--water-mid)] px-10 pb-28 pt-5 text-white">
            <Wave className="absolute inset-x-0 -top-8 h-9 text-[var(--water-top)]" />
            <span className="font-display block text-7xl uppercase leading-none">
              {item.weight}
            </span>
            <span className="mt-1 block text-[16px]">
              {[item.caughtBy, item.location].filter(Boolean).join(", ")}
            </span>
          </figcaption>
        </figure>
      )}
    </section>
  );
}
