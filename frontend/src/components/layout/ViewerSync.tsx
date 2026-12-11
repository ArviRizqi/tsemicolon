"use client";

import { useEffect } from "react";
import { refreshViewer } from "@/lib/stores";

/** Memuat status pengunjung (login, Gema, Simpan, Ikuti) sekali saat halaman dibuka. */
export function ViewerSync() {
  useEffect(() => {
    void refreshViewer();
  }, []);
  return null;
}
