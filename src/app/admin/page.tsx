import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Images, Upload, Star } from "lucide-react";

export const revalidate = 0;

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { count: totalWorks } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true });

  const { count: featuredCount } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true })
    .eq("is_featured", true);

  const { data: recentUploads } = await supabase
    .from("artworks")
    .select("id, title, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Total Works", value: totalWorks || 0, icon: Images },
    { label: "Featured", value: featuredCount || 0, icon: Star },
  ];

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-display font-bold text-surface-950 mb-1">
        Dashboard
      </h1>
      <p className="text-surface-800/40 text-sm mb-8">
        Manage your portfolio
      </p>

      <div className="grid grid-cols-2 gap-4 mb-10">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="p-5 rounded-xl bg-surface-100/50 border border-surface-200/50"
            >
              <Icon className="text-accent mb-2" size={20} />
              <p className="text-2xl font-bold text-surface-950">
                {stat.value}
              </p>
              <p className="text-xs text-surface-800/40 mt-0.5">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      <Link
        href="/admin/upload"
        className="inline-flex items-center gap-2 px-5 py-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors mb-10"
      >
        <Upload size={16} />
        Upload New Art
      </Link>

      {recentUploads && recentUploads.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-surface-800/60 mb-3">
            Recent Uploads
          </h2>
          <div className="space-y-2">
            {recentUploads.map((art) => (
              <div
                key={art.id}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface-200/30 transition-colors"
              >
                <span className="text-sm text-surface-950">{art.title}</span>
                <span className="text-xs text-surface-800/30">
                  {new Date(art.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
