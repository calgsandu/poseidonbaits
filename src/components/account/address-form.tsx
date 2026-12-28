"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { upsertDefaultAddress } from "@/actions/account";
import { Notice, type NoticeState } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import {
  accountAddressFormSchema,
  type AccountAddressFormInput,
} from "@/lib/validations/account";

export function AddressForm({
  initialValues,
}: {
  initialValues: AccountAddressFormInput;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<NoticeState>(null);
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
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
      <TextField
        label="Nume și prenume"
        required
        autoComplete="shipping name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <TextField
        label="Telefon"
        required
        type="tel"
        autoComplete="shipping tel"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <TextField
        className="sm:col-span-2"
        label="Strada, numărul, blocul, apartamentul"
        required
        autoComplete="shipping street-address"
        error={errors.street?.message}
        {...register("street")}
      />
      <TextField
        label="Orașul sau satul"
        required
        autoComplete="shipping address-level2"
        error={errors.city?.message}
        {...register("city")}
      />
      <TextField
        label="Raionul"
        autoComplete="shipping address-level1"
        error={errors.region?.message}
        {...register("region")}
      />
      <TextField
        label="Cod poștal"
        autoComplete="shipping postal-code"
        error={errors.postalCode?.message}
        {...register("postalCode")}
      />
      <TextField
        label="Țara"
        required
        autoComplete="shipping country-name"
        error={errors.country?.message}
        {...register("country")}
      />
      {message && (
        <Notice kind={message.kind} className="sm:col-span-2">
          {message.text}
        </Notice>
      )}
      <button type="submit" disabled={disabled} className="btn btn-primary justify-self-start">
        {disabled ? "Se salvează..." : "Salvează adresa"}
      </button>
    </form>
  );
}
