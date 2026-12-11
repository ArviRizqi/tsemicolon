import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "outline" | "ghost";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-full text-sm font-medium transition-colors disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink px-5 text-paper hover:bg-ink/85",
  outline:
    "border border-ink bg-paper px-5 text-ink hover:bg-ink hover:text-paper",
  ghost: "px-3 text-ink hover:underline",
};

/** Kelas tombol, bisa dipakai di elemen lain bila perlu. */
export function buttonClasses(variant: ButtonVariant = "primary", className = "") {
  return [base, variants[variant], className].filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button type="button" className={buttonClasses(variant, className)} {...props} />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** Tautan yang tampil seperti tombol (untuk navigasi, bukan aksi). */
export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
