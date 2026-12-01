import AdminNav from "@/components/AdminNav";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="border-b border-[rgb(var(--border))] px-4 py-3 flex items-center gap-4">
        <Link
          href="/"
          className="text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <span className="text-sm font-bold">eco-k admin</span>
      </div>
      <div className="flex flex-col lg:flex-row">
        <AdminNav />
        <div className="flex-1 p-4 sm:p-6 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
