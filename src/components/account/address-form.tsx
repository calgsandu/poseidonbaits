"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MapPinHouse } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { upsertDefaultAddress } from "@/actions/account";
import {
  accountAddressFormSchema,
  type AccountAddressFormInput,
} from "@/lib/validations/account";

type MessageState = { kind: "success" | "error"; text: string } | null;

export function AddressForm({
  initialValues,
}: {
  initialValues: AccountAddressFormInput;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<MessageState>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<AccountAddressFormInput>({
    defaultValues: initialValues,
    resolver: zodResolver(accountAddressFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setMessage(null);

    startTransition(async () => {
      const result = await upsertDefaultAddress(values);

      if (!result.ok) {
        setMessage({ kind: "error", text: result.message });
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          if (!messages?.[0]) continue;
          setError(field as keyof AccountAddressFormInput, {
            message: messages[0],
            type: "server",
          });
        }
        return;
      }

      reset(values);
      setMessage({ kind: "success", text: result.message });
      router.refresh();
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      {message ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            message.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="shipping-name" className="mb-1.5 block text-sm font-medium">
            Nume destinatar
          </label>
          <input
            id="shipping-name"
            type="text"
            autoComplete="shipping name"
            {...register("fullName")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.fullName ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.fullName.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="shipping-phone" className="mb-1.5 block text-sm font-medium">
            Telefon livrare
          </label>
          <input
            id="shipping-phone"
            type="tel"
            autoComplete="shipping tel"
            {...register("phone")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.phone ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="shipping-street" className="mb-1.5 block text-sm font-medium">
          Stradă / adresă
        </label>
        <input
          id="shipping-street"
          type="text"
          autoComplete="shipping street-address"
          {...register("street")}
          className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
        />
        {errors.street ? (
          <p className="mt-1.5 text-sm text-rose-600">{errors.street.message}</p>
        ) : null}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="shipping-city" className="mb-1.5 block text-sm font-medium">
            Oraș / localitate
          </label>
          <input
            id="shipping-city"
            type="text"
            autoComplete="shipping address-level2"
            {...register("city")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.city ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.city.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="shipping-region" className="mb-1.5 block text-sm font-medium">
            Raion / regiune
          </label>
          <input
            id="shipping-region"
            type="text"
            autoComplete="shipping address-level1"
            {...register("region")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.region ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.region.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="shipping-postal-code" className="mb-1.5 block text-sm font-medium">
            Cod poștal
          </label>
          <input
            id="shipping-postal-code"
            type="text"
            autoComplete="shipping postal-code"
            {...register("postalCode")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.postalCode ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.postalCode.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="shipping-country" className="mb-1.5 block text-sm font-medium">
            Țară
          </label>
          <input
            id="shipping-country"
            type="text"
            autoComplete="shipping country-name"
            {...register("country")}
            className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.country ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.country.message}</p>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <MapPinHouse className="h-4 w-4" />
        )}
        {disabled ? "Se salvează..." : "Salvează adresa"}
      </button>
    </form>
  );
}
