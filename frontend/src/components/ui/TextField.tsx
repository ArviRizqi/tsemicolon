import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "min-h-12 w-full rounded-lg border border-line-strong bg-paper px-4 text-base text-ink placeholder:text-muted aria-[invalid=true]:border-ink aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-ink";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Tambahan di sisi kanan label, mis. penghitung karakter. */
  meta?: ReactNode;
  children: ReactNode;
}

/** Label, petunjuk, dan pesan galat yang tersambung ke kontrol lewat aria-describedby. */
export function FieldShell({ id, label, hint, error, meta, children }: FieldShellProps) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {meta}
      </div>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] font-medium text-ink">
          {error}
        </p>
      )}
    </div>
  );
}

/** Nilai aria-describedby untuk kontrol di dalam FieldShell. */
export function describedBy(id: string, hint?: string, error?: string) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ id, label, hint, error, className, ...props }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${inputClass} ${className ?? ""}`}
        {...props}
      />
    </FieldShell>
  );
}
