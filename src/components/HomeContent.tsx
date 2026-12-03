"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getFullImageUrl } from "@/lib/supabase/image";
import type { Artwork, Collection } from "@/lib/types";
import Link from "next/link";
import { Mail, Heart, ExternalLink, Plus, X } from "lucide-react";

interface SiteSettings {
  banner_path: string;
  banner_overlay: string;
  description: string;
  bottom_text: string;
  social_email: string;
  social_instagram: string;
  social_twitter: string;
  background_color: string;
  background_image: string;
}

interface Props {
  settings: SiteSettings | null;
  newest: Artwork | null;
  collections: Collection[];
  isAdmin: boolean;
}

export default function HomeContent({
  settings,
  newest,
  collections: initialCollections,
  isAdmin,
}: Props) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bannerPath, setBannerPath] = useState(settings?.banner_path || "");
  const [description, setDescription] = useState(
    settings?.description || ""
  );
  const [bottomText, setBottomText] = useState(settings?.bottom_text || "");
  const [socialEmail, setSocialEmail] = useState(
    settings?.social_email || ""
  );
  const [socialInstagram, setSocialInstagram] = useState(
    settings?.social_instagram || ""
  );
  const [socialTwitter, setSocialTwitter] = useState(
    settings?.social_twitter || ""
  );

  const [bannerOverlayPath, setBannerOverlayPath] = useState(settings?.banner_overlay || "");

  const [bgColor, setBgColor] = useState(settings?.background_color || "#0a0a0a");
  const [bgImagePath, setBgImagePath] = useState(settings?.background_image || "");

  const [collections, setCollections] = useState(initialCollections);
  const [newGalleryName, setNewGalleryName] = useState("");
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const bannerUrl = bannerPath
    ? getFullImageUrl(supabaseUrl, bannerPath)
    : "";
  const newestUrl = newest
    ? getFullImageUrl(supabaseUrl, newest.image_path)
    : "";
  const bannerOverlayUrl = bannerOverlayPath
    ? getFullImageUrl(supabaseUrl, bannerOverlayPath)
    : "";
  const bgImageUrl = bgImagePath
    ? getFullImageUrl(supabaseUrl, bgImagePath)
    : "";

  async function uploadBanner(file: File) {
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `banner-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("artworks")
      .upload(path, file, { cacheControl: "31536000" });
    if (!error) setBannerPath(path);
  }

  async function uploadOverlay(file: File) {
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `overlay-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("artworks")
      .upload(path, file, { cacheControl: "31536000" });
    if (!error) setBannerOverlayPath(path);
  }

  async function uploadBgImage(file: File) {
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `bg-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("artworks")
      .upload(path, file, { cacheControl: "31536000" });
    if (!error) setBgImagePath(path);
  }

  async function save() {
    setSaving(true);
    const supabase = createClient();
    await supabase.from("site_settings").upsert({
      id: 1,
      banner_path: bannerPath,
      banner_overlay: bannerOverlayPath,
      description,
      bottom_text: bottomText,
      social_email: socialEmail,
      social_instagram: socialInstagram,
      social_twitter: socialTwitter,
      background_color: bgColor,
      background_image: bgImagePath,
    });
    setSaving(false);
    setEditing(false);
  }

  async function addGallery() {
    const name = newGalleryName.trim();
    if (!name) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("collections")
      .insert({ name })
      .select()
      .single();
    if (data) {
      setCollections([...collections, data]);
      setNewGalleryName("");
      await supabase.from("tags").upsert({ name }, { onConflict: "name" });
    }
  }

  async function removeGallery(id: string) {
    const supabase = createClient();
    await supabase.from("collections").delete().eq("id", id);
    setCollections(collections.filter((c) => c.id !== id));
  }

  const pageStyle: React.CSSProperties = {
    backgroundColor: bgColor || "#0a0a0a",
    ...(bgImageUrl
      ? {
          backgroundImage: `url(${bgImageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }
      : {}),
  };

  return (
    <div className="min-h-screen" style={pageStyle}>
      {/* ── Background controls (edit mode) ── */}
      {editing && (
        <div className="bg-black/70 backdrop-blur-sm px-4 py-3 flex flex-wrap items-center gap-3 text-xs text-white">
          <span className="font-medium">background:</span>
          <label className="flex items-center gap-1.5 cursor-pointer">
            color
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-7 h-7 rounded border border-white/20 bg-transparent cursor-pointer"
            />
          </label>
          <span className="text-white/40">|</span>
          <label className="btn bg-white/10 text-white border-0 cursor-pointer">
            upload bg image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadBgImage(f);
              }}
            />
          </label>
          {bgImagePath && (
            <button
              onClick={() => setBgImagePath("")}
              className="btn bg-white/10 text-white border-0"
            >
              remove bg image
            </button>
          )}
        </div>
      )}

      {/* ── Banner ── */}
      <div className="relative w-full h-56 sm:h-72 md:h-80 bg-[rgb(var(--border))] overflow-hidden">
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[rgb(var(--border)/.3)]" />
        )}

        {/* Overlay image (logo/graphic on top of banner) */}
        {bannerOverlayUrl && (
          <img
            src={bannerOverlayUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        )}

        {isAdmin && (
          <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
            <Link href="/admin" className="btn bg-black/40 text-white border-0 backdrop-blur-sm">
              account
            </Link>
            {editing ? (
              <button
                onClick={save}
                className="btn bg-black/40 text-white border-0 backdrop-blur-sm"
              >
                {saving ? "saving..." : "save"}
              </button>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="btn bg-black/40 text-white border-0 backdrop-blur-sm"
              >
                edit
              </button>
            )}
          </div>
        )}

        {editing && (
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            <label className="btn bg-black/40 text-white border-0 backdrop-blur-sm cursor-pointer">
              change banner bg
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadBanner(f);
                }}
              />
            </label>
            <label className="btn bg-black/40 text-white border-0 backdrop-blur-sm cursor-pointer">
              {bannerOverlayPath ? "change overlay" : "add overlay (.png)"}
              <input
                type="file"
                accept="image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadOverlay(f);
                }}
              />
            </label>
            {bannerOverlayPath && (
              <button
                onClick={() => setBannerOverlayPath("")}
                className="btn bg-black/40 text-white border-0 backdrop-blur-sm"
              >
                remove overlay
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Social links */}
        {editing ? (
          <div className="flex flex-wrap gap-2 mb-6">
            <input
              value={socialEmail}
              onChange={(e) => setSocialEmail(e.target.value)}
              placeholder="email"
              className="edit-input w-48"
            />
            <input
              value={socialInstagram}
              onChange={(e) => setSocialInstagram(e.target.value)}
              placeholder="instagram url"
              className="edit-input w-48"
            />
            <input
              value={socialTwitter}
              onChange={(e) => setSocialTwitter(e.target.value)}
              placeholder="twitter/x url"
              className="edit-input w-48"
            />
          </div>
        ) : (
          <div className="flex items-center gap-4 mb-6 text-[rgb(var(--muted))]">
            {socialEmail && (
              <a
                href={`mailto:${socialEmail}`}
                className="hover:text-[rgb(var(--fg))] transition-colors"
              >
                <Mail size={18} />
              </a>
            )}
            {socialInstagram && (
              <a
                href={socialInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[rgb(var(--fg))] transition-colors"
              >
                <Heart size={18} />
              </a>
            )}
            {socialTwitter && (
              <a
                href={socialTwitter}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[rgb(var(--fg))] transition-colors"
              >
                <ExternalLink size={18} />
              </a>
            )}
          </div>
        )}

        {/* Two-column: main + galleries */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* ── Left column ── */}
          <div className="flex-1 min-w-0">
            {/* Description */}
            {editing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="edit-input mb-8 resize-y"
                placeholder="Write a description..."
              />
            ) : (
              description && (
                <p className="text-sm leading-relaxed text-[rgb(var(--muted))] mb-8 max-w-lg">
                  {description}
                </p>
              )
            )}

            {/* Newest artwork */}
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  newest
                </h2>
                {newest && (
                  <button
                    onClick={() => setViewingImage(newestUrl)}
                    className="text-xs text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))]"
                  >
                    [open]
                  </button>
                )}
              </div>

              {newest ? (
                <div>
                  <button
                    onClick={() => setViewingImage(newestUrl)}
                    className="w-full text-left"
                  >
                    <img
                      src={newestUrl}
                      alt={newest.title}
                      className="w-full max-h-[60vh] object-contain bg-[rgb(var(--border)/.2)]"
                      loading="eager"
                    />
                  </button>
                  <p className="mt-2 text-sm text-[rgb(var(--muted))]">
                    {newest.title}
                  </p>
                </div>
              ) : (
                <div className="border border-[rgb(var(--border))] p-12 text-center text-sm text-[rgb(var(--muted))]">
                  {isAdmin ? (
                    <Link href="/admin/upload" className="hover:underline">
                      upload your first piece →
                    </Link>
                  ) : (
                    "coming soon"
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Right column: Galleries ── */}
          <div className="w-full md:w-52 flex-shrink-0">
            <h2 className="text-lg font-bold tracking-tight mb-3">
              galleries
            </h2>
            <div className="border border-[rgb(var(--border))]">
              {collections.map((c) => (
                <div
                  key={c.id}
                  className="border-b border-[rgb(var(--border))] last:border-b-0 flex items-center justify-between"
                >
                  <Link
                    href={`/gallery?c=${encodeURIComponent(c.name)}`}
                    className="flex-1 px-3 py-2.5 text-sm hover:bg-[rgb(var(--fg)/.03)] transition-colors"
                  >
                    {c.name}
                  </Link>
                  {editing && (
                    <button
                      onClick={() => removeGallery(c.id)}
                      className="px-2 py-2.5 text-[rgb(var(--muted))] hover:text-red-500"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}

              {collections.length === 0 && !editing && (
                <p className="px-3 py-2.5 text-xs text-[rgb(var(--muted))]">
                  no galleries yet
                </p>
              )}

              {editing && (
                <div className="border-t border-[rgb(var(--border))] p-2 flex gap-1">
                  <input
                    value={newGalleryName}
                    onChange={(e) => setNewGalleryName(e.target.value)}
                    placeholder="gallery name"
                    onKeyDown={(e) => e.key === "Enter" && addGallery()}
                    className="edit-input text-xs flex-1"
                  />
                  <button
                    onClick={addGallery}
                    className="btn px-2"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}

              {!editing && isAdmin && (
                <button
                  onClick={() => setEditing(true)}
                  className="w-full border-t border-[rgb(var(--border))] px-3 py-2.5 text-center text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))] hover:bg-[rgb(var(--fg)/.03)]"
                >
                  <Plus size={16} className="mx-auto" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom editable text */}
        <div className="mt-12">
          {editing ? (
            <textarea
              value={bottomText}
              onChange={(e) => setBottomText(e.target.value)}
              rows={4}
              className="edit-input resize-y"
              placeholder="Add text here..."
            />
          ) : (
            bottomText && (
              <p className="text-sm leading-relaxed text-[rgb(var(--muted))] max-w-2xl">
                {bottomText}
              </p>
            )
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 pb-8 text-xs text-[rgb(var(--muted)/.5)]">
          &copy; {new Date().getFullYear()} eco-k
        </footer>
      </div>

      {/* ── Fullscreen image viewer ── */}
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
