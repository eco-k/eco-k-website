"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getFullImageUrl, getThumbnailUrl } from "@/lib/supabase/image";
import type { Artwork } from "@/lib/types";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GalleryInner() {
  const searchParams = useSearchParams();
  const collectionFilter = searchParams.get("c");

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      let query = supabase
        .from("artworks")
        .select("*")
        .order("created_at", { ascending: false });

      if (collectionFilter) {
        query = query.eq("collection", collectionFilter);
      }

      const { data } = await query;
      if (data) setArtworks(data);
      setLoading(false);
    }
    load();
  }, [collectionFilter]);

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {collectionFilter || "all work"}
          </h1>
          <span className="text-xs text-[rgb(var(--muted))]">
            {!loading &&
              `${artworks.length} piece${artworks.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-[rgb(var(--muted))]">loading...</p>
        ) : artworks.length === 0 ? (
          <p className="text-sm text-[rgb(var(--muted))]">
            {collectionFilter
              ? "no pieces in this gallery yet."
              : "no artwork yet."}
          </p>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
            {artworks.map((art) => (
              <button
                key={art.id}
                onClick={() =>
                  setViewingImage(
                    getFullImageUrl(supabaseUrl, art.image_path)
                  )
                }
                className="w-full mb-4 break-inside-avoid text-left group"
              >
                <img
                  src={getThumbnailUrl(supabaseUrl, art.image_path)}
                  alt={art.title}
                  loading="lazy"
                  className="w-full"
                />
                <p className="mt-1 text-xs text-[rgb(var(--muted))] group-hover:text-[rgb(var(--fg))] transition-colors">
                  {art.title}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {viewingImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center cursor-pointer"
          onClick={() => setViewingImage(null)}
        >
          <img
            src={viewingImage}
            alt=""
            className="max-w-[92vw] max-h-[92vh] object-contain"
          />
          <span className="absolute top-4 right-4 text-white/50 text-sm">
            [close]
          </span>
        </div>
      )}
    </div>
  );
}
