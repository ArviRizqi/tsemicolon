import Link from "next/link";
import { buttonClasses } from "./Button";

/**
 * Pesan "tidak ditemukan" untuk halaman 404 dan data yang hanya ada di
 * browser. Teks dan tujuan sudah diterjemahkan oleh pemanggil.
 */
export function NotFoundMessage({
  title,
  body,
  actionLabel,
  actionHref,
}: {
  title: string;
  body: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="mx-auto max-w-reading px-6 py-24">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-4 text-[17px] leading-relaxed text-muted">{body}</p>
      <Link href={actionHref} className={buttonClasses("outline", "mt-8")}>
        {actionLabel}
      </Link>
    </div>
  );
}
