import { clientCall } from "@/lib/api";
import type { AdminResult } from "@/lib/admin-errors";

const call = (path: string, body: unknown = {}) => clientCall<AdminResult>("POST", `/admin${path}`, body) as Promise<AdminResult>;

/** Sembunyikan dari publik (soft delete) atau pulihkan. */
export const setPostHiddenAction = (postId: string, hidden: boolean) => call(`/posts/${encodeURIComponent(postId)}/hidden`, { hidden });
/** Hapus permanen. */
export const deletePostAction = (postId: string) => call(`/posts/${encodeURIComponent(postId)}/delete`);
export const resolveReportAction = (reportId: string, status: "RESOLVED" | "DISMISSED") =>
  call(`/reports/${encodeURIComponent(reportId)}/resolve`, { status });
export const takeDownReportTargetAction = (reportId: string) => call(`/reports/${encodeURIComponent(reportId)}/takedown`);
export const setUserSuspendedAction = (userId: string, suspended: boolean) =>
  call(`/users/${encodeURIComponent(userId)}/suspended`, { suspended });
export const setUserRoleAction = (userId: string, role: "USER" | "ADMIN") =>
  call(`/users/${encodeURIComponent(userId)}/role`, { role });
