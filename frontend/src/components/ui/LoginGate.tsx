import { ButtonLink } from "@/components/ui/Button";
import { localizedHref, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";

/** Pengganti halaman yang butuh akun: ajakan masuk/daftar, lalu kembali ke `path`. */
export function LoginGate({
  locale,
  path,
  title,
  body,
}: {
  locale: Locale;
  path: string;
  title: string;
  body: string;
}) {
  const copy = getCopy(locale);
  const next = encodeURIComponent(localizedHref(locale, path));
  return (
    <div className={path === "/koleksi" ? "folio collection" : "mx-auto max-w-reading px-6 py-24"}>
      <div className={path === "/koleksi" ? "folio-head" : undefined}>
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">{title}</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-muted">{body}</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={`${localizedHref(locale, "/masuk")}?next=${next}`}>
          {copy.auth.login}
        </ButtonLink>
        <ButtonLink href={`${localizedHref(locale, "/daftar")}?next=${next}`} variant="outline">
          {copy.auth.signup}
        </ButtonLink>
      </div>
    </div>
  );
}
