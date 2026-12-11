import { getInitials } from "@/lib/format";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-[13px]",
  lg: "size-16 text-xl",
} as const;

/**
 * Avatar inisial monokrom. Dekoratif (aria-hidden): nama penulis selalu
 * ditampilkan sebagai teks di sebelahnya.
 */
export function Avatar({
  name,
  size = "sm",
}: {
  name: string;
  size?: keyof typeof sizes;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-medium text-paper ${sizes[size]}`}
    >
      {getInitials(name)}
    </span>
  );
}
