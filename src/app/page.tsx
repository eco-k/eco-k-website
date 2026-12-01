import { createClient } from "@/lib/supabase/server";
import { getThumbnailUrl, getFullImageUrl } from "@/lib/supabase/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const { data: featured } = await supabase
    .from("artworks")
    .select("*")
    .eq("is_featured", true)
    .order("display_order", { ascending: true })
    .limit(6);

  const { data: recent } = await supabase
    .from("artworks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);

  const heroArt = featured?.[0] || recent?.[0];
  const displayWorks = featured?.length ? featured : recent?.slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative h-[70vh] sm:h-[85vh] flex items-center justify-center overflow-hidden">
        {heroArt ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${getFullImageUrl(supabaseUrl, heroArt.image_path)})`,
            }}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-surface-800" />
        )}

        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-display font-bold text-white tracking-tight">
            eco-k
          </h1>
          <p className="mt-4 text-white/60 text-lg sm:text-xl font-light max-w-md mx-auto">
            Art &amp; Illustration Portfolio
          </p>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm font-medium backdrop-blur transition-all"
          >
            View Gallery
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Featured / Recent Works */}
      {displayWorks && displayWorks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-surface-950">
                {featured?.length ? "Featured Works" : "Recent Works"}
              </h2>
              <p className="text-surface-800/40 text-sm mt-1">
                A selection of pieces
              </p>
            </div>
            <Link
              href="/gallery"
              className="text-accent hover:text-accent-hover text-sm font-medium flex items-center gap-1 transition-colors"
            >
              See all
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {displayWorks.map((art) => (
              <Link
                key={art.id}
                href={`/gallery`}
                className="group relative aspect-square rounded-lg overflow-hidden bg-surface-200/30"
              >
                <img
                  src={getThumbnailUrl(supabaseUrl, art.image_path)}
                  alt={art.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white text-sm font-medium truncate">
                      {art.title}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {(!displayWorks || displayWorks.length === 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-surface-800/40 text-lg">
            Portfolio is being set up. Check back soon!
          </p>
        </section>
      )}
    </>
  );
}
