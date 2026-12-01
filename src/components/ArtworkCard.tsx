"use client";

import { type Artwork } from "@/lib/types";
import { getThumbnailUrl } from "@/lib/supabase/image";
import { useState } from "react";

interface Props {
  artwork: Artwork;
  onClick: () => void;
  index: number;
}

export default function ArtworkCard({ artwork, onClick, index }: Props) {
  const [loaded, setLoaded] = useState(false);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  return (
    <button
      onClick={onClick}
      className="group relative w-full text-left rounded-lg overflow-hidden bg-surface-200/30 animate-fade-in-delay"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative overflow-hidden">
        <img
          src={getThumbnailUrl(supabaseUrl, artwork.image_path)}
          alt={artwork.title}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={`w-full h-auto transition-all duration-500 group-hover:scale-105 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {!loaded && (
          <div className="absolute inset-0 bg-surface-200 animate-pulse" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <h3 className="text-white font-medium text-sm truncate">
            {artwork.title}
          </h3>
          {artwork.medium && (
            <p className="text-white/60 text-xs mt-0.5">{artwork.medium}</p>
          )}
        </div>
      </div>
    </button>
  );
}
