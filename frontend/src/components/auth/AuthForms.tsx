"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { signInAction, signUpAction, type AuthField, type AuthResult } from "@/actions/auth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { localizedHref, swapLocale } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { refreshViewer } from "@/lib/stores";
import { safeNext } from "@/lib/validation";

type Errors = Partial<Record<AuthField, string>>;

/**
 * Tujuan setelah masuk: halaman asal (?next=) atau beranda, dipindahkan ke
 * bahasa saat ini bila pengguna sempat berganti bahasa.
 */
function useNextPath() {
  const locale = useLocale();
  return swapLocale(safeNext(useSearchParams().get("next")), locale);
}

/** Jalankan aksi masuk/daftar; bila berhasil, muat ulang status lalu ke tujuan. */
function useAuthSubmit(next: string, run: (data: FormData) => Promise<AuthResult>) {
  const router = useRouter();
  const copy = useCopy();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await run(data);
      if (!result.ok) {
        // Galat tanpa kolom (mis. terlalu banyak percobaan) tampil di ringkasan.
        setErrors({ [result.field ?? "email"]: copy.authForm.errors[result.code] });
        return;
      }
      setErrors({});
      await refreshViewer();
      router.replace(next);
      router.refresh();
    });
  }
  return { errors, pending, onSubmit };
}

function ErrorSummary({ errors }: { errors: Errors }) {
  const copy = useCopy();
  const messages = Object.values(errors);
  if (messages.length === 0) return null;
  return (
    <div role="alert" className="mb-6 rounded-lg border border-ink p-4 text-sm">
      <p className="font-medium">{copy.authForm.errorSummary}</p>
      <ul className="mt-2 list-disc pl-5">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </div>
  );
}

function FormFrame({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[440px] px-6 pb-24 pt-16">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{intro}</p>
      <div className="mt-8">{children}</div>
      <p className="mt-8 text-sm text-muted">{footer}</p>
    </div>
  );
}

export function LoginForm() {
  const copy = useCopy();
  const locale = useLocale();
  const next = useNextPath();
  const { errors, pending, onSubmit } = useAuthSubmit(next, (data) =>
    signInAction({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    }),
  );

  return (
    <FormFrame
      title={copy.authForm.loginTitle}
      intro={copy.authForm.loginIntro}
      footer={
        <>
          {copy.authForm.noAccount}{" "}
          <Link
            href={`${localizedHref(locale, "/daftar")}?next=${encodeURIComponent(next)}`}
            className="font-medium text-ink underline underline-offset-4"
          >
            {copy.auth.signup}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorSummary errors={errors} />
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={copy.authForm.email}
          error={errors.email}
          required
        />
        <TextField
          id="password"
          type="password"
          autoComplete="current-password"
          label={copy.authForm.password}
          error={errors.password}
          required
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {copy.authForm.submitLogin}
        </Button>
      </form>
    </FormFrame>
  );
}

export function SignupForm() {
  const copy = useCopy();
  const locale = useLocale();
  const next = useNextPath();
  const { errors, pending, onSubmit } = useAuthSubmit(next, (data) =>
    signUpAction({
      displayName: String(data.get("displayName") ?? ""),
      username: String(data.get("username") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    }),
  );

  return (
    <FormFrame
      title={copy.authForm.signupTitle}
      intro={copy.authForm.signupIntro}
      footer={
        <>
          {copy.authForm.haveAccount}{" "}
          <Link
            href={`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(next)}`}
            className="font-medium text-ink underline underline-offset-4"
          >
            {copy.auth.login}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorSummary errors={errors} />
        <TextField
          id="displayName"
          autoComplete="name"
          label={copy.authForm.displayName}
          error={errors.displayName}
          required
        />
        <TextField
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          label={copy.authForm.username}
          hint={copy.authForm.usernameHint}
          error={errors.username}
          required
        />
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={copy.authForm.email}
          error={errors.email}
          required
        />
        <TextField
          id="password"
          type="password"
          autoComplete="new-password"
          label={copy.authForm.password}
          hint={copy.authForm.passwordHint}
          error={errors.password}
          required
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {copy.authForm.submitSignup}
        </Button>
      </form>
    </FormFrame>
  );
}
