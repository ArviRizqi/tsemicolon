"use client";

import { useSyncExternalStore } from "react";
import type { SessionUser } from "./types";

/**
 * Status pengunjung di sisi klien: siapa yang masuk, tulisan mana yang sudah
 * di-Gema/disimpan, penulis mana yang diikuti. Sumber kebenarannya server
 * (GET /api/viewer); di sini hanya salinan untuk menampilkan tombol dengan
 * benar. Halaman publik tetap bisa di-cache karena status ini diambil
 * terpisah, bukan dirender ke dalam HTML.
 *
 * Perubahan (Gema, Simpan, Ikuti) dilakukan server action; hasilnya
 * diterapkan ke sini lewat `applyFlag`.
 */

export interface Interactions {
  echoed: string[];
  saved: string[];
}

interface ViewerStoreState {
  /** false sampai respons pertama dari server tiba. */
  ready: boolean;
  user: SessionUser | null;
  interactions: Interactions;
  following: string[];
}

const empty: Interactions = { echoed: [], saved: [] };
const initial: ViewerStoreState = { ready: false, user: null, interactions: empty, following: [] };

let state: ViewerStoreState = initial;
const listeners = new Set<() => void>();

function set(next: ViewerStoreState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useSelector<T>(select: (s: ViewerStoreState) => T, serverValue: T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => serverValue,
  );
}

export const useViewerReady = () => useSelector((s) => s.ready, false);
export const useSession = () => useSelector((s) => s.user, null);
export const useInteractions = () => useSelector((s) => s.interactions, empty);
export const useFollows = () => useSelector((s) => s.following, initial.following);

interface ViewerPayload {
  user: SessionUser | null;
  echoed?: string[];
  saved?: string[];
  following?: string[];
}

/** Ambil ulang status dari server (saat halaman dimuat, setelah masuk/keluar). */
export async function refreshViewer(): Promise<void> {
  try {
    const response = await fetch("/api/v1/viewer", { cache: "no-store", credentials: "same-origin" });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as ViewerPayload;
    set({
      ready: true,
      user: data.user,
      interactions: { echoed: data.echoed ?? [], saved: data.saved ?? [] },
      following: data.following ?? [],
    });
  } catch {
    // Jaringan putus: anggap belum masuk, tapi jangan menahan UI selamanya.
    set({ ...state, ready: true });
  }
}

export function clearViewer() {
  set({ ready: true, user: null, interactions: empty, following: [] });
}

function withFlag(list: string[], id: string, active: boolean): string[] {
  const without = list.filter((item) => item !== id);
  return active ? [...without, id] : without;
}

/** Terapkan hasil server action (status akhir yang sah) ke salinan klien. */
export function applyFlag(kind: "echoed" | "saved" | "following", id: string, active: boolean) {
  if (kind === "following") {
    set({ ...state, following: withFlag(state.following, id, active) });
    return;
  }
  set({
    ...state,
    interactions: { ...state.interactions, [kind]: withFlag(state.interactions[kind], id, active) },
  });
}
