import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/AuthForms";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getCopy(await getLocale());
  return { title: copy.authForm.signupTitle, robots: { index: false } };
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
