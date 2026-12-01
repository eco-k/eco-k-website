"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Artwork } from "@/lib/types";
import ArtworkCard from "@/components/ArtworkCard";
import TagFilter from "@/components/TagFilter";
import Lightbox from "@/components/Lightbox";

export default function GalleryPage() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("artworks")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) {
        setArtworks(data);
        const tags = new Set<string>();
        data.forEach((a) => a.tags?.forEach((t: string) => tags.add(t)));
        setAllTags(Array.from(tags).sort());
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = selectedTag
    ? artworks.filter((a) => a.tags?.includes(selectedTag))
    : artworks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-surface-950">
          Gallery
        </h1>
        <p className="text-surface-800/40 text-sm mt-1">
          {artworks.length} piece{artworks.length === 1 ? "" : "s"}
        </p>
      </div>

      {allTags.length > 0 && (
        <div className="mb-8">
          <TagFilter
            tags={allTags}
            selected={selectedTag}
            onSelect={setSelectedTag}
          />
        </div>
      )}

      {loading ? (
        <div className="masonry">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg bg-surface-200/50 animate-pulse"
              style={{ height: `${200 + Math.random() * 200}px` }}
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-surface-800/40 text-lg">
            {artworks.length === 0
              ? "No artwork yet. Upload some from the admin panel!"
              : "No pieces match this filter."}
          </p>
        </div>
      ) : (
        <div className="masonry">
          {filtered.map((art, i) => (
            <ArtworkCard
              key={art.id}
              artwork={art}
              index={i}
              onClick={() => setLightboxIndex(i)}
            />
          ))}
        </div>
      )}

      {lightboxIndex !== null && filtered[lightboxIndex] && (
        <Lightbox
          artwork={filtered[lightboxIndex]}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))
          }
          onNext={() =>
            setLightboxIndex((prev) =>
              prev !== null && prev < filtered.length - 1 ? prev + 1 : prev
            )
          }
          hasPrev={lightboxIndex > 0}
          hasNext={lightboxIndex < filtered.length - 1}
        />
      )}
    </div>
  );
}
