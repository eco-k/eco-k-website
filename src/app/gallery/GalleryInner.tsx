"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getFullImageUrl, getThumbnailUrl } from "@/lib/supabase/image";
import type { Artwork, Tag } from "@/lib/types";
import Link from "next/link";
import { ArrowLeft, Plus, X, Pencil, Check } from "lucide-react";

export default function GalleryInner() {
  const searchParams = useSearchParams();
  const collectionFilter = searchParams.get("c");

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [viewingArt, setViewingArt] = useState<Artwork | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [bannerUrl, setBannerUrl] = useState("");
  const [collectionDesc, setCollectionDesc] = useState("");

  const [showTagMgr, setShowTagMgr] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#6b8aed");
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadTags, setUploadTags] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();
      setIsAdmin(!!user);

      const { data: settings } = await supabase
        .from("site_settings")
        .select("banner_path")
        .single();
      if (settings?.banner_path) {
        setBannerUrl(getFullImageUrl(supabaseUrl, settings.banner_path));
      }

      if (collectionFilter) {
        const { data: col } = await supabase
          .from("collections")
          .select("description")
          .eq("name", collectionFilter)
          .single();
        if (col?.description) setCollectionDesc(col.description);
      }

      const { data: tags } = await supabase
        .from("tags")
        .select("*")
        .order("name");
      if (tags) setAllTags(tags);

      let query = supabase
        .from("artworks")
        .select("*")
        .order("created_at", { ascending: false });
      if (collectionFilter) {
        query = query.or(`collection.eq.${collectionFilter},tags.cs.{"${collectionFilter}"}`);
      }
      const { data } = await query;
      if (data) setArtworks(data);

      if (collectionFilter) {
        setActiveTags(new Set([collectionFilter]));
      }
      setLoading(false);
    }
    load();
  }, [collectionFilter, supabaseUrl]);

  const filteredArtworks =
    activeTags.size === 0 ||
    (activeTags.size === 1 && collectionFilter && activeTags.has(collectionFilter))
      ? artworks
      : artworks.filter((art) => {
          const extraTags = Array.from(activeTags).filter((t) => t !== collectionFilter);
          return extraTags.some((t) => art.tags?.includes(t));
        });

  const artworkTags = Array.from(
    new Set(artworks.flatMap((a) => a.tags || []))
  );

  function toggleTag(name: string) {
    if (name === collectionFilter) return;
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function getTagColor(name: string): string {
    return allTags.find((t) => t.name === name)?.color || "#888";
  }

  async function createTag() {
    const name = newTagName.trim();
    if (!name) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("tags")
      .insert({ name, color: newTagColor })
      .select()
      .single();
    if (data) {
      setAllTags([...allTags, data]);
      setNewTagName("");
      setNewTagColor("#6b8aed");
    }
  }

  async function saveEditTag() {
    if (!editingTag) return;
    const supabase = createClient();
    await supabase
      .from("tags")
      .update({ name: editName, color: editColor })
      .eq("id", editingTag.id);
    setAllTags(
      allTags.map((t) =>
        t.id === editingTag.id ? { ...t, name: editName, color: editColor } : t
      )
    );
    setEditingTag(null);
  }

  async function deleteTag(id: string) {
    const supabase = createClient();
    await supabase.from("tags").delete().eq("id", id);
    setAllTags(allTags.filter((t) => t.id !== id));
  }

  function handleFileSelect(file: File) {
    setUploadFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setUploadPreview(e.target?.result as string);
    reader.readAsDataURL(file);
    if (collectionFilter) {
      setUploadTags(new Set([collectionFilter]));
    }
  }

  function toggleUploadTag(name: string) {
    if (name === collectionFilter) return;
    setUploadTags((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  async function handleUpload() {
    if (!uploadFile) return;
    setUploading(true);
    const supabase = createClient();
    const ext = uploadFile.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("artworks")
      .upload(path, uploadFile, { cacheControl: "31536000" });
    if (error) {
      setUploading(false);
      return;
    }

    const tagsArr = Array.from(uploadTags);
    if (collectionFilter && !tagsArr.includes(collectionFilter)) {
      tagsArr.push(collectionFilter);
    }

    const { data } = await supabase
      .from("artworks")
      .insert({
        title: uploadTitle || "untitled",
        description: uploadDesc,
        image_path: path,
        tags: tagsArr,
        collection: collectionFilter || "",
      })
      .select()
      .single();
    if (data) setArtworks([data, ...artworks]);

    setUploadFile(null);
    setUploadPreview("");
    setUploadTitle("");
    setUploadDesc("");
    setUploadTags(new Set());
    setUploading(false);
    setShowUpload(false);
  }

  return (
    <div className="min-h-screen">
      {/* ── Banner ── */}
      <div className="relative w-full h-40 sm:h-56 bg-[rgb(var(--border))] overflow-hidden">
        {bannerUrl ? (
          <img src={bannerUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-[rgb(var(--border)/.3)]" />
        )}
        <div className="absolute top-3 left-3">
          <Link
            href="/"
            className="btn bg-black/40 text-white border-0 backdrop-blur-sm inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> back
          </Link>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {/* Title + primary tag */}
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {collectionFilter || "all work"}
          </h1>
          {collectionFilter && (
            <span
              className="text-xs px-2.5 py-1 rounded-full text-white font-medium"
              style={{ backgroundColor: getTagColor(collectionFilter) }}
            >
              {collectionFilter}
            </span>
          )}
          <span className="text-xs text-[rgb(var(--muted))]">
            {!loading && `${filteredArtworks.length} piece${filteredArtworks.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {/* Description */}
        {collectionDesc && (
          <p className="text-sm text-[rgb(var(--muted))] mb-4 max-w-xl">
            {collectionDesc}
          </p>
        )}

        {/* ── Tag filters ── */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {collectionFilter && (
            <span
              className="text-xs px-2.5 py-1 rounded-full text-white font-medium opacity-80 cursor-default"
              style={{ backgroundColor: getTagColor(collectionFilter) }}
              title="primary tag (always on)"
            >
              {collectionFilter}
            </span>
          )}
          {artworkTags
            .filter((t) => t !== collectionFilter)
            .map((tagName) => {
              const active = activeTags.has(tagName);
              const color = getTagColor(tagName);
              return (
                <button
                  key={tagName}
                  onClick={() => toggleTag(tagName)}
                  className="text-xs px-2.5 py-1 rounded-full font-medium transition-all"
                  style={
                    active
                      ? { backgroundColor: color, color: "#fff" }
                      : {
                          backgroundColor: "transparent",
                          border: `1px solid ${color}`,
                          color: color,
                          opacity: 0.6,
                        }
                  }
                >
                  {tagName}
                </button>
              );
            })}
          {allTags
            .filter((t) => !artworkTags.includes(t.name) && t.name !== collectionFilter)
            .map((tag) => (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.name)}
                className="text-xs px-2.5 py-1 rounded-full font-medium transition-all"
                style={{
                  backgroundColor: "transparent",
                  border: `1px solid ${tag.color}`,
                  color: tag.color,
                  opacity: activeTags.has(tag.name) ? 1 : 0.4,
                }}
              >
                {tag.name}
              </button>
            ))}
          {isAdmin && (
            <button
              onClick={() => setShowTagMgr(!showTagMgr)}
              className="text-xs px-2 py-1 rounded-full border border-dashed border-[rgb(var(--muted))] text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))] hover:border-[rgb(var(--fg))]"
            >
              manage tags
            </button>
          )}
        </div>

        {/* ── Tag manager (admin) ── */}
        {showTagMgr && isAdmin && (
          <div className="mb-6 p-4 border border-[rgb(var(--border))] rounded">
            <h3 className="text-sm font-bold mb-3">manage tags</h3>
            <div className="space-y-2 mb-3">
              {allTags.map((tag) =>
                editingTag?.id === tag.id ? (
                  <div key={tag.id} className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editColor}
                      onChange={(e) => setEditColor(e.target.value)}
                      className="w-7 h-7 rounded border border-[rgb(var(--border))] bg-transparent cursor-pointer"
                    />
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="edit-input flex-1 text-xs"
                    />
                    <button onClick={saveEditTag} className="btn px-2">
                      <Check size={14} />
                    </button>
                    <button onClick={() => setEditingTag(null)} className="btn px-2">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div key={tag.id} className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="text-sm flex-1">{tag.name}</span>
                    <button
                      onClick={() => {
                        setEditingTag(tag);
                        setEditName(tag.name);
                        setEditColor(tag.color);
                      }}
                      className="text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))]"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => deleteTag(tag.id)}
                      className="text-[rgb(var(--muted))] hover:text-red-500"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={newTagColor}
                onChange={(e) => setNewTagColor(e.target.value)}
                className="w-7 h-7 rounded border border-[rgb(var(--border))] bg-transparent cursor-pointer"
              />
              <input
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="new tag name"
                onKeyDown={(e) => e.key === "Enter" && createTag()}
                className="edit-input flex-1 text-xs"
              />
              <button onClick={createTag} className="btn">
                <Plus size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ── Image grid ── */}
        {loading ? (
          <p className="text-sm text-[rgb(var(--muted))]">loading...</p>
        ) : (
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-3">
            {/* Upload tile (admin only) */}
            {isAdmin && (
              <button
                onClick={() => setShowUpload(true)}
                className="w-full mb-3 break-inside-avoid aspect-square border-2 border-dashed border-[rgb(var(--border))] flex items-center justify-center hover:border-[rgb(var(--fg))] transition-colors group"
              >
                <Plus
                  size={32}
                  className="text-[rgb(var(--muted))] group-hover:text-[rgb(var(--fg))] transition-colors"
                />
              </button>
            )}

            {filteredArtworks.map((art) => (
              <button
                key={art.id}
                onClick={() => setViewingArt(art)}
                className="w-full mb-3 break-inside-avoid text-left group"
              >
                <img
                  src={getThumbnailUrl(supabaseUrl, art.image_path)}
                  alt={art.title}
                  loading="lazy"
                  className="w-full"
                />
                <p className="mt-1 text-xs text-[rgb(var(--muted))] group-hover:text-[rgb(var(--fg))] transition-colors truncate">
                  {art.title}
                </p>
              </button>
            ))}
          </div>
        )}

        {filteredArtworks.length === 0 && !loading && (
          <p className="text-sm text-[rgb(var(--muted))] text-center py-12">
            {collectionFilter ? "no pieces in this gallery yet." : "no artwork yet."}
          </p>
        )}
      </div>

      {/* ── Upload modal ── */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--bg))] border border-[rgb(var(--border))] p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">upload artwork</h3>
              <button onClick={() => setShowUpload(false)}>
                <X size={18} className="text-[rgb(var(--muted))]" />
              </button>
            </div>

            {!uploadFile ? (
              <label className="block border-2 border-dashed border-[rgb(var(--border))] p-12 text-center cursor-pointer hover:border-[rgb(var(--fg))]">
                <Plus size={24} className="mx-auto mb-2 text-[rgb(var(--muted))]" />
                <span className="text-sm text-[rgb(var(--muted))]">
                  click to select image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                  }}
                />
              </label>
            ) : (
              <div className="space-y-3">
                <img
                  src={uploadPreview}
                  alt="preview"
                  className="w-full max-h-48 object-contain bg-[rgb(var(--border)/.2)]"
                />
                <input
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="title"
                  className="edit-input text-sm"
                />
                <textarea
                  value={uploadDesc}
                  onChange={(e) => setUploadDesc(e.target.value)}
                  placeholder="description / text"
                  rows={3}
                  className="edit-input text-sm resize-y"
                />
                <div>
                  <p className="text-xs text-[rgb(var(--muted))] mb-2">tags:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {collectionFilter && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: getTagColor(collectionFilter) }}
                      >
                        {collectionFilter}
                      </span>
                    )}
                    {allTags
                      .filter((t) => t.name !== collectionFilter)
                      .map((tag) => (
                        <button
                          key={tag.id}
                          onClick={() => toggleUploadTag(tag.name)}
                          className="text-xs px-2 py-0.5 rounded-full font-medium transition-all"
                          style={
                            uploadTags.has(tag.name)
                              ? { backgroundColor: tag.color, color: "#fff" }
                              : {
                                  border: `1px solid ${tag.color}`,
                                  color: tag.color,
                                  opacity: 0.5,
                                }
                          }
                        >
                          {tag.name}
                        </button>
                      ))}
                  </div>
                </div>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn w-full py-2 disabled:opacity-50"
                >
                  {uploading ? "uploading..." : "upload"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Image detail view ── */}
      {viewingArt && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingArt(null);
          }}
        >
          <div className="max-w-4xl w-full flex flex-col md:flex-row gap-6 max-h-[92vh]">
            <div className="flex-1 flex items-center justify-center min-w-0">
              <img
                src={getFullImageUrl(supabaseUrl, viewingArt.image_path)}
                alt={viewingArt.title}
                className="max-w-full max-h-[80vh] object-contain"
              />
            </div>
            <div className="md:w-64 flex-shrink-0 text-white">
              <button
                onClick={() => setViewingArt(null)}
                className="text-white/50 text-sm mb-4 hover:text-white"
              >
                [close]
              </button>
              <h2 className="text-lg font-bold mb-2">{viewingArt.title}</h2>
              {viewingArt.description && (
                <p className="text-sm text-white/70 mb-4 leading-relaxed">
                  {viewingArt.description}
                </p>
              )}
              {viewingArt.tags && viewingArt.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {viewingArt.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: getTagColor(tag) }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {viewingArt.medium && (
                <p className="text-xs text-white/40 mt-4">{viewingArt.medium}</p>
              )}
              {viewingArt.year && (
                <p className="text-xs text-white/40">{viewingArt.year}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
