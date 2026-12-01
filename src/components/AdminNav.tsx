"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  Images,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/upload", label: "Upload", icon: Upload },
  { href: "/admin/works", label: "My Works", icon: Images },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="w-full lg:w-64 lg:min-h-[calc(100vh-4rem)] bg-surface-100/50 border-b lg:border-b-0 lg:border-r border-surface-200/50">
      <div className="p-4 lg:p-6 lg:sticky lg:top-16">
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-accent/10 text-accent"
                    : "text-surface-800/60 hover:text-surface-950 hover:bg-surface-200/50"
                }`}
              >
                <Icon size={16} />
                {link.label}
              </Link>
            );
          })}
        </div>
        <div className="hidden lg:flex flex-col gap-2 mt-8 pt-8 border-t border-surface-200/50">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-surface-800/40 hover:text-surface-950 hover:bg-surface-200/50 transition-colors"
          >
            <ArrowLeft size={16} />
            View Site
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-surface-800/40 hover:text-red-500 hover:bg-red-500/5 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
