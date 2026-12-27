import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="folio editorial">
      <header className="folio-head">
        <small>04 / Admin</small>
        <h1>Meja redaksi</h1>
      </header>
      <AdminNav />
      {children}
    </div>
  );
}
