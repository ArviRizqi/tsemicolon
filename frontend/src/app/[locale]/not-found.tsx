import { NotFoundMessage } from "@/components/ui/NotFoundMessage";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";

export default async function NotFound() {
  const locale = await getLocale();
  const copy = getCopy(locale);
  return (
    <NotFoundMessage
      title={copy.notFound.title}
      body={copy.notFound.body}
      actionLabel={copy.reader.backHome}
      actionHref={localizedHref(locale, "/")}
    />
  );
}
