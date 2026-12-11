"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import * as admin from "@/actions/admin";
import { adminErrorText, type AdminResult } from "@/lib/admin-errors";

const ops = {
  setPostHidden: admin.setPostHiddenAction,
  deletePost: admin.deletePostAction,
  resolveReport: admin.resolveReportAction,
  takeDown: admin.takeDownReportTargetAction,
  setUserSuspended: admin.setUserSuspendedAction,
  setUserRole: admin.setUserRoleAction,
} as const;
export type AdminOp = keyof typeof ops;

/** Tombol aksi kecil untuk baris tabel admin: konfirmasi (bila perlu), jalankan, segarkan data. */
export function ActionButton({
  label,
  op,
  args,
  confirmText,
  danger = false,
}: {
  label: string;
  op: AdminOp;
  /** Argumen untuk aksi (harus bisa diserialisasi: dikirim dari halaman server). */
  args: unknown[];
  confirmText?: string;
  danger?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          setError("");
          startTransition(async () => {
            const result = await (ops[op] as (...a: unknown[]) => Promise<AdminResult>)(...args);
            if (!result.ok) setError(adminErrorText[result.code]);
            else router.refresh();
          });
        }}
        className={`min-h-9 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50 ${
          danger
            ? "border-ink bg-ink text-paper hover:bg-ink/85"
            : "border-ink/40 text-ink hover:border-ink hover:bg-ink hover:text-paper"
        }`}
      >
        {pending ? "…" : label}
      </button>
      {error && (
        <span role="alert" className="mt-1 text-xs underline">
          {error}
        </span>
      )}
    </span>
  );
}
