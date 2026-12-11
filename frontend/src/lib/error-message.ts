import type { ContentErrorCode } from "@/actions/content";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { maxTags } from "./limits";

/** Teks galat (sesuai bahasa) untuk kode yang dikembalikan server action. */
export function contentErrorText(copy: Dictionary, code: ContentErrorCode): string {
  switch (code) {
    case "unauthorized":
      return copy.errors.loginFirst;
    case "rateLimited":
      return copy.errors.rateLimited;
    case "notFound":
      return copy.errors.notFound;
    case "titleRequired":
      return copy.editor.errors.titleRequired;
    case "bodyRequired":
      return copy.editor.errors.bodyRequired;
    case "sourceRequired":
      return copy.editor.errors.sourceRequired;
    case "tooManyTags":
      return copy.editor.errors.tagsTooMany(maxTags);
    case "serverError":
      return copy.errors.serverError;
    default:
      return copy.errors.generic;
  }
}
