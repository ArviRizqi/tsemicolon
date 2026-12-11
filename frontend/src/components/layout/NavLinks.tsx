"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/i18n/LocaleProvider";
import { NavLinksView } from "./NavLinksView";

export function NavLinks() {
  return <NavLinksView pathname={usePathname()} locale={useLocale()} />;
}
