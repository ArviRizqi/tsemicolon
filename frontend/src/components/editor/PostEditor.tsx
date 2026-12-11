"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { createPostAction } from "@/actions/content";
import { PostContent } from "@/components/post/PostBody";
import { Button } from "@/components/ui/Button";
import {
  FieldShell,
  TextField,
  describedBy,
  inputClass,
} from "@/components/ui/TextField";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { contentErrorText } from "@/lib/error-message";
import {
  bodyMaxLength,
  maxTags,
  sourceMaxLength,
  titleMaxLength,
} from "@/lib/limits";
import type { Lang, PostType } from "@/lib/types";
import { parseTags } from "@/lib/validation";

type Field = "title" | "body" | "source" | "tags";
type Errors = Partial<Record<Field, string>>;

const types: PostType[] = ["poem", "prose", "quote"];
const languages: Lang[] = ["id", "en"];

export function PostEditor() {
  const router = useRouter();
  const copy = useCopy();
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | undefined>();

  const [type, setType] = useState<PostType>("poem");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [source, setSource] = useState("");
  const [lang, setLang] = useState<Lang>("id");
  const [tagsInput, setTagsInput] = useState("");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [errors, setErrors] = useState<Errors>({});

  const isQuote = type === "quote";
  const max = bodyMaxLength[type];

  function validate(): Errors {
    const e = copy.editor.errors;
    const next: Errors = {};
    if (!isQuote && !title.trim()) next.title = e.titleRequired;
    if (body.trim().length < (isQuote ? 3 : 10)) next.body = e.bodyRequired;
    else if (body.length > max) next.body = e.bodyTooLong(max);
    if (isQuote && !source.trim()) next.source = e.sourceRequired;
    if (parseTags(tagsInput).length > maxTags) next.tags = e.tagsTooMany(maxTags);
    return next;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setTab("write");
      return;
    }

    setServerError(undefined);
    startTransition(async () => {
      const result = await createPostAction({
        type,
        lang,
        title,
        body,
        source,
        tags: tagsInput,
      });
      if (!result.ok) {
        setServerError(contentErrorText(copy, result.code));
        return;
      }
      router.push(localizedHref(locale, `/tulisan/${result.slug}`));
    });
  }

  const errorList = [...Object.values(errors), ...(serverError ? [serverError] : [])];
  const bodyId = "body";

  return (
    <div className="mx-auto max-w-reading px-6 pb-24 pt-12">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {copy.editor.title}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{copy.editor.intro}</p>

      <form onSubmit={onSubmit} noValidate className="mt-10 space-y-7">
        {errorList.length > 0 && (
          <div role="alert" className="rounded-lg border border-ink p-4 text-sm">
            <p className="font-medium">{copy.editor.errorSummary}</p>
            <ul className="mt-2 list-disc pl-5">
              {errorList.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{copy.editor.typeLegend}</legend>
          <div className="flex flex-wrap gap-2">
            {types.map((value) => (
              <label
                key={value}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line-strong px-5 text-sm has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
              >
                <input
                  type="radio"
                  name="type"
                  value={value}
                  checked={type === value}
                  onChange={() => setType(value)}
                  className="sr-only"
                />
                {copy.types[value]}
              </label>
            ))}
          </div>
        </fieldset>

        {!isQuote && (
          <TextField
            id="title"
            label={copy.editor.titleLabel}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={titleMaxLength}
            error={errors.title}
            lang={lang}
            className="font-serif text-xl"
          />
        )}

        <div>
          <div role="group" aria-label={copy.editor.tabsLabel} className="mb-3 flex gap-6">
            {(["write", "preview"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={`min-h-11 border-b-2 text-[15px] ${
                  tab === value
                    ? "border-ink font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {value === "write" ? copy.editor.tabWrite : copy.editor.tabPreview}
              </button>
            ))}
          </div>

          {tab === "write" ? (
            <FieldShell
              id={bodyId}
              label={copy.editor.bodyLabel}
              hint={copy.editor.bodyHints[type]}
              error={errors.body}
              meta={
                <span className="text-[13px] text-muted">
                  {copy.editor.counter(body.length, max)}
                </span>
              }
            >
              <textarea
                id={bodyId}
                name={bodyId}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                lang={lang}
                rows={isQuote ? 4 : 14}
                aria-invalid={errors.body ? true : undefined}
                aria-describedby={describedBy(bodyId, copy.editor.bodyHints[type], errors.body)}
                className={`${inputClass} resize-y py-3 font-serif text-xl leading-[1.7]`}
              />
            </FieldShell>
          ) : (
            <div className="min-h-48 rounded-lg border border-line p-6">
              {body.trim() ? (
                <>
                  {!isQuote && title.trim() && (
                    <h2
                      lang={lang}
                      className="mb-8 font-serif text-[32px] font-medium leading-tight tracking-tight"
                    >
                      {title}
                    </h2>
                  )}
                  <PostContent
                    post={{
                      type,
                      lang,
                      body,
                      sourceNote: isQuote ? source.trim() || undefined : undefined,
                    }}
                  />
                </>
              ) : (
                <p className="text-muted">{copy.editor.previewEmpty}</p>
              )}
            </div>
          )}
        </div>

        {isQuote && (
          <div>
            <TextField
              id="source"
              label={copy.editor.sourceLabel}
              hint={copy.editor.sourceHint}
              value={source}
              onChange={(event) => setSource(event.target.value)}
              maxLength={sourceMaxLength}
              error={errors.source}
            />
            <button
              type="button"
              onClick={() => setSource(copy.editor.sourceOwn)}
              className="mt-1 min-h-11 text-sm font-medium underline underline-offset-4"
            >
              {copy.editor.sourceOwn}
            </button>
          </div>
        )}

        <div className="grid gap-7 sm:grid-cols-2">
          <FieldShell id="lang" label={copy.editor.languageLabel}>
            <select
              id="lang"
              name="lang"
              value={lang}
              onChange={(event) => setLang(event.target.value as Lang)}
              className={inputClass}
            >
              {languages.map((value) => (
                <option key={value} value={value}>
                  {copy.languages[value]}
                </option>
              ))}
            </select>
          </FieldShell>

          <TextField
            id="tags"
            label={copy.editor.tagsLabel}
            hint={copy.editor.tagsHint}
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
            error={errors.tags}
            autoCapitalize="none"
          />
        </div>

        <Button type="submit" disabled={pending}>
          {copy.editor.publish}
        </Button>
      </form>
    </div>
  );
}
