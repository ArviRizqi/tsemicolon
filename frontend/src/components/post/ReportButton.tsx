"use client";

import { useState, useTransition, type FormEvent } from "react";
import { reportPostAction } from "@/actions/content";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FieldShell, inputClass } from "@/components/ui/TextField";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { reportNoteMaxLength } from "@/lib/limits";
import { contentErrorText } from "@/lib/error-message";
import { useSession, useViewerReady } from "@/lib/stores";
import type { ReportReason } from "@/lib/types";
import { usePathname } from "next/navigation";

const reasons: ReportReason[] = ["plagiarism", "spam", "harassment", "other"];

/**
 * Melaporkan tulisan (plagiarisme, spam, pelecehan). Laporan perlu akun dan
 * ditinjau manual oleh pengelola (tabel reports, status OPEN).
 */
export function ReportButton({ postId }: { postId: string }) {
  const copy = useCopy();
  const locale = useLocale();
  const pathname = usePathname();
  const ready = useViewerReady();
  const session = useSession();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [reason, setReason] = useState<ReportReason>("plagiarism");
  const [note, setNote] = useState("");

  if (!ready) return null;

  if (!session) {
    return (
      <p className="mt-6 text-[13px] text-muted">
        <ButtonLink
          href={`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(pathname)}`}
          variant="ghost"
          className="min-h-11 px-0 text-muted"
        >
          {copy.report.loginPrompt}
        </ButtonLink>
      </p>
    );
  }

  if (sent) {
    return (
      <p role="status" className="mt-6 text-sm text-muted">
        {copy.report.thanks}
      </p>
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await reportPostAction({ postId, reason, note });
      if (result.ok) setSent(true);
      else setError(contentErrorText(copy, result.code));
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="mt-4 min-h-11 text-[13px] text-muted underline underline-offset-4 hover:text-ink"
      >
        {copy.report.button}
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      aria-label={copy.report.title}
      className="mt-6 space-y-5 rounded-lg border border-line-strong p-5"
    >
      <div>
        <h3 className="font-medium">{copy.report.title}</h3>
        <p className="mt-1 text-sm text-muted">{copy.report.intro}</p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{copy.report.reasonLegend}</legend>
        <div className="space-y-1">
          {reasons.map((value) => (
            <label key={value} className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="radio"
                name="reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="size-4 accent-[var(--color-ink)]"
              />
              {copy.report.reasons[value]}
            </label>
          ))}
        </div>
      </fieldset>

      <FieldShell id="report-note" label={copy.report.noteLabel}>
        <textarea
          id="report-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={reportNoteMaxLength}
          rows={3}
          className={`${inputClass} min-h-20 resize-y py-3`}
        />
      </FieldShell>

      <div className="flex flex-wrap gap-3">
        {error && (
          <p role="alert" className="w-full text-sm">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {copy.report.submit}
        </Button>
        <Button variant="outline" onClick={() => setOpen(false)}>
          {copy.report.cancel}
        </Button>
      </div>
    </form>
  );
}
