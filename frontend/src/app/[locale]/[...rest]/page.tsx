import { notFound } from "next/navigation";

/**
 * Menangkap semua alamat yang tidak punya halaman, lalu memicu not-found di
 * dalam layout bahasa (header, footer, dan bahasa yang benar tetap tampil).
 */
export default function CatchAllPage() {
  notFound();
}
