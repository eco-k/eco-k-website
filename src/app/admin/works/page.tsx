"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getThumbnailUrl } from "@/lib/supabase/image";
import type { Artwork } from "@/lib/types";
import { Trash2, Star, Pencil, Check, X, Loader2 } from "lucide-react";

export default function ManageWorksPage() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", tags: "", medium: "", year: "" });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("artworks")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setArtworks(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggleFeatured(art: Artwork) {
    const supabase = createClient();
    await supabase
      .from("artworks")
      .update({ is_featured: !art.is_featured })
      .eq("id", art.id);
    setArtworks((prev) =>
      prev.map((a) =>
        a.id === art.id ? { ...a, is_featured: !a.is_featured } : a
      )
    );
  }

  async function deleteArt(art: Artwork) {
    if (!confirm(`Delete "${art.title}"? This can't be undone.`)) return;
    const supabase = createClient();
    await supabase.storage.from("artworks").remove([art.image_path]);
    await supabase.from("artworks").delete().eq("id", art.id);
    setArtworks((prev) => prev.filter((a) => a.id !== art.id));
  }

  function startEdit(art: Artwork) {
    setEditing(art.id);
    setEditForm({
      title: art.title,
      description: art.description || "",
      tags: (art.tags || []).join(", "),
      medium: art.medium || "",
      year: art.year?.toString() || "",
    });
  }

  async function saveEdit(id: string) {
    const supabase = createClient();
    const tags = editForm.tags.split(",").map((t) => t.trim()).filter(Boolean);
    await supabase
      .from("artworks")
      .update({
        title: editForm.title,
        description: editForm.description,
        tags,
        medium: editForm.medium,
        year: editForm.year ? parseInt(editForm.year) : null,
      })
      .eq("id", id);
    setEditing(null);
    load();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-accent" size={24} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-display font-bold text-surface-950 mb-1">
        My Works
      </h1>
      <p className="text-surface-800/40 text-sm mb-8">
        {artworks.length} piece{artworks.length === 1 ? "" : "s"} — click the
        star to feature, pencil to edit
      </p>

      {artworks.length === 0 ? (
        <p className="text-surface-800/40 py-20 text-center">
          Nothing here yet! Go upload some art.
        </p>
      ) : (
        <div className="space-y-3">
          {artworks.map((art) => (
            <div
              key={art.id}
              className="flex gap-4 p-3 rounded-xl border border-surface-200/50 bg-surface-100/30 hover:bg-surface-100/60 transition-colors"
            >
              <img
                src={getThumbnailUrl(supabaseUrl, art.image_path)}
                alt={art.title}
                className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
              />

              {editing === art.id ? (
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-0.5 text-sm font-medium text-surface-950"
                  />
                  <input
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Description"
                    className="w-full bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-0.5 text-xs text-surface-800/60"
                  />
                  <div className="flex gap-2">
                    <input
                      value={editForm.tags}
                      onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                      placeholder="Tags (comma separated)"
                      className="flex-1 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-0.5 text-xs text-surface-800/60"
                    />
                    <input
                      value={editForm.medium}
                      onChange={(e) => setEditForm({ ...editForm, medium: e.target.value })}
                      placeholder="Medium"
                      className="w-24 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-0.5 text-xs text-surface-800/60"
                    />
                    <input
                      value={editForm.year}
                      onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                      placeholder="Year"
                      className="w-14 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-0.5 text-xs text-surface-800/60"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-950 truncate">
                    {art.title}
                  </p>
                  {art.description && (
                    <p className="text-xs text-surface-800/40 truncate mt-0.5">
                      {art.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {art.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded bg-surface-200/50 text-surface-800/50 text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1 flex-shrink-0">
                {editing === art.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(art.id)}
                      className="p-1.5 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                      title="Save"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="p-1.5 text-surface-800/40 hover:text-surface-950 hover:bg-surface-200/50 rounded-lg transition-colors"
                      title="Cancel"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => toggleFeatured(art)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        art.is_featured
                          ? "text-amber-500 hover:bg-amber-500/10"
                          : "text-surface-800/20 hover:text-amber-500 hover:bg-amber-500/10"
                      }`}
                      title={art.is_featured ? "Unfeature" : "Feature on homepage"}
                    >
                      <Star size={16} fill={art.is_featured ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={() => startEdit(art)}
                      className="p-1.5 text-surface-800/30 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => deleteArt(art)}
                      className="p-1.5 text-surface-800/20 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
