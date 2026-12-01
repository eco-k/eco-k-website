"use client";

import { type Artwork } from "@/lib/types";
import { getFullImageUrl } from "@/lib/supabase/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useCallback } from "react";

interface Props {
  artwork: Artwork;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export default function Lightbox({
  artwork,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: Props) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext) onNext();
    },
    [onClose, onPrev, onNext, hasPrev, hasNext]
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [handleKey]);

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors z-10"
        aria-label="Close"
      >
        <X size={24} />
      </button>

      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white/50 hover:text-white transition-colors z-10"
          aria-label="Previous"
        >
          <ChevronLeft size={32} />
        </button>
      )}

      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/50 hover:text-white transition-colors z-10"
          aria-label="Next"
        >
          <ChevronRight size={32} />
        </button>
      )}

      <div
        className="max-w-[90vw] max-h-[90vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={getFullImageUrl(supabaseUrl, artwork.image_path)}
          alt={artwork.title}
          className="max-w-full max-h-[80vh] object-contain rounded-sm"
        />
        <div className="mt-4 text-center">
          <h2 className="text-white text-lg font-medium">{artwork.title}</h2>
          <div className="flex items-center justify-center gap-3 mt-1 text-white/50 text-sm">
            {artwork.medium && <span>{artwork.medium}</span>}
            {artwork.year && <span>{artwork.year}</span>}
          </div>
          {artwork.description && (
            <p className="text-white/40 text-sm mt-2 max-w-lg">
              {artwork.description}
            </p>
          )}
          {artwork.tags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 mt-3">
              {artwork.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-white/10 text-white/50 text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
