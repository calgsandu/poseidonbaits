type AuthShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  variant?: "default" | "inverted";
};

export function AuthShell({
  children,
  title,
  subtitle,
  footer,
  variant = "default",
}: AuthShellProps) {
  const isInverted = variant === "inverted";

  return (
    <section
      className={`flex min-h-[calc(100vh-11rem)] items-center justify-center px-4 py-12 ${
        isInverted ? "bg-white" : "bg-[var(--color-primary)]"
      }`}
    >
      <div className="w-full max-w-md">
        <div
          className={`rounded-2xl p-6 shadow-xl sm:p-8 ${
            isInverted
              ? "bg-[var(--color-primary)] text-white shadow-[0_24px_64px_rgba(1,36,59,0.28)]"
              : "bg-white text-[var(--color-primary)] shadow-black/20"
          }`}
        >
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">
              {title}
            </h1>
            {subtitle ? (
              <p
                className={`mt-2 text-sm ${
                  isInverted ? "text-white/72" : "text-[var(--color-text-muted)]"
                }`}
              >
                {subtitle}
              </p>
            ) : null}
          </div>

          {children}
        </div>

        {footer ? (
          <p
            className={`mt-6 text-center text-sm ${
              isInverted ? "text-[var(--color-text-muted)]" : "text-white/80"
            }`}
          >
            {footer}
          </p>
        ) : null}
      </div>
    </section>
  );
}
