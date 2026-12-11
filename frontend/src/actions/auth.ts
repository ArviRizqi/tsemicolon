import { clientCall } from "@/lib/api";

export type AuthField = "email" | "password" | "username" | "displayName";
export type AuthErrorCode =
  | "emailInvalid"
  | "passwordShort"
  | "nameRequired"
  | "usernameInvalid"
  | "usernameReserved"
  | "emailTaken"
  | "usernameTaken"
  | "invalidCredentials"
  | "accountSuspended"
  | "rateLimited"
  | "serverError";
export type AuthResult =
  | { ok: true }
  | { ok: false; field?: AuthField; code: AuthErrorCode };

/** Semua "action" di folder ini memanggil REST API backend dari browser (lihat src/lib/api.ts). */
export const signUpAction = (input: {
  displayName: string;
  username: string;
  email: string;
  password: string;
}) => clientCall<AuthResult>("POST", "/auth/signup", input) as Promise<AuthResult>;

export const signInAction = (input: { email: string; password: string }) =>
  clientCall<AuthResult>("POST", "/auth/login", input) as Promise<AuthResult>;

export async function signOutAction(): Promise<void> {
  await clientCall("POST", "/auth/logout", {});
}
