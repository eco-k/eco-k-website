"use client";

import { Suspense } from "react";
import GalleryInner from "./GalleryInner";

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <p className="text-sm text-[rgb(var(--muted))]">loading...</p>
        </div>
      }
    >
      <GalleryInner />
    </Suspense>
  );
}
