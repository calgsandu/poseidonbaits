"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { TextField } from "@/components/ui/text-field";

export function PasswordField(
  props: Omit<ComponentProps<typeof TextField>, "multiline" | "type"> &
    Pick<ComponentProps<"input">, "autoComplete">,
) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <TextField
        {...(props as ComponentProps<typeof TextField>)}
        required
        {...{ type: visible ? "text" : "password" }}
      />
      {/* Sits on the input, whose top is the label's height plus its margin. */}
      <button
        type="button"
        aria-label={visible ? "Ascunde parola" : "Arată parola"}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
        className="absolute right-0.5 top-[29px] flex h-12 w-12 items-center justify-center bg-transparent text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
      >
        {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}
