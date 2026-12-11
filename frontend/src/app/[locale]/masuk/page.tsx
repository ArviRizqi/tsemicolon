import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/AuthForms";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getCopy(await getLocale());
  return { title: copy.authForm.loginTitle, robots: { index: false } };
}

export default function LoginPage() {
  // useSearchParams (tujuan ?next=) di klien perlu Suspense.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
