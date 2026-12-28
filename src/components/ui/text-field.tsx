import { useId, type ComponentProps, type ReactNode } from "react";

type Props = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
} & (
  | ({ multiline?: false } & Omit<ComponentProps<"input">, "className">)
  | ({ multiline: true } & Omit<ComponentProps<"textarea">, "className">)
);

/** Label, input and what is wrong with it. Fields that may stay empty say so. */
export function TextField({ label, hint, error, className = "", ...props }: Props) {
  const id = useId();
  const noteId = `${id}-note`;
  const { multiline, ...rest } = props;
  const shared = {
    id,
    className: "field",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? noteId : undefined,
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {label}
        {!rest.required && !rest.readOnly && !rest.disabled && (
          <span className="font-normal text-[var(--color-text-muted)]"> (opțional)</span>
        )}
      </label>
      {multiline ? (
        <textarea rows={3} {...(rest as ComponentProps<"textarea">)} {...shared} />
      ) : (
        <input {...(rest as ComponentProps<"input">)} {...shared} />
      )}
      {(error || hint) && (
        <p
          id={noteId}
          className={`mt-1.5 text-sm ${error ? "font-semibold text-rose-700" : "text-[var(--color-text-muted)]"}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
