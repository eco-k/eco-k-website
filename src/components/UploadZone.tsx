"use client";

import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { Upload, X, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Collection, UploadingFile } from "@/lib/types";

export default function UploadZone() {
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.from("collections").select("*").order("name").then(({ data }) => {
      if (data) setCollections(data);
    });
  }, []);

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles: UploadingFile[] = accepted.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      description: "",
      tags: "",
      collection: "",
      medium: "",
      year: "",
      uploading: false,
      done: false,
      error: "",
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"] },
  });

  function updateFile(index: number, updates: Partial<UploadingFile>) {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...updates } : f))
    );
  }

  function removeFile(index: number) {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSubmit() {
    setSubmitting(true);
    const supabase = createClient();

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.done) continue;

      updateFile(i, { uploading: true, error: "" });

      const ext = f.file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("artworks")
        .upload(path, f.file, { cacheControl: "31536000", upsert: false });

      if (uploadError) {
        updateFile(i, { uploading: false, error: uploadError.message });
        continue;
      }

      const manualTags = f.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const tags = f.collection
        ? [f.collection, ...manualTags.filter((t) => t !== f.collection)]
        : manualTags;

      const { error: insertError } = await supabase.from("artworks").insert({
        title: f.title || "Untitled",
        description: f.description,
        image_path: path,
        tags,
        collection: f.collection,
        medium: f.medium,
        year: f.year ? parseInt(f.year) : null,
      });

      if (insertError) {
        updateFile(i, { uploading: false, error: insertError.message });
      } else {
        updateFile(i, { uploading: false, done: true });
      }
    }

    setSubmitting(false);
    router.refresh();
  }

  const allDone = files.length > 0 && files.every((f) => f.done);
  const hasPending = files.some((f) => !f.done);

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
          isDragActive
            ? "border-accent bg-accent/5"
            : "border-surface-300/50 hover:border-accent/50 hover:bg-surface-200/30"
        }`}
      >
        <input {...getInputProps()} />
        <Upload
          className={`mx-auto mb-3 ${isDragActive ? "text-accent" : "text-surface-800/30"}`}
          size={40}
        />
        <p className="text-surface-800/60 font-medium">
          {isDragActive ? "Drop your art here!" : "Drag & drop images here"}
        </p>
        <p className="text-surface-800/30 text-sm mt-1">
          or click to browse — PNG, JPG, GIF, WebP
        </p>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          {files.map((f, i) => (
            <div
              key={i}
              className={`flex gap-4 p-4 rounded-xl border transition-colors ${
                f.done
                  ? "border-green-500/20 bg-green-500/5"
                  : f.error
                    ? "border-red-500/20 bg-red-500/5"
                    : "border-surface-200/50 bg-surface-100/50"
              }`}
            >
              <img
                src={f.preview}
                alt="Preview"
                className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <input
                  type="text"
                  placeholder="Title"
                  value={f.title}
                  onChange={(e) => updateFile(i, { title: e.target.value })}
                  disabled={f.done}
                  className="w-full bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-sm font-medium text-surface-950 placeholder:text-surface-800/30 disabled:opacity-50"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={f.description}
                  onChange={(e) =>
                    updateFile(i, { description: e.target.value })
                  }
                  disabled={f.done}
                  className="w-full bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-xs text-surface-800/60 placeholder:text-surface-800/30 disabled:opacity-50"
                />
                <div className="flex flex-wrap gap-2">
                  <select
                    value={f.collection}
                    onChange={(e) => updateFile(i, { collection: e.target.value })}
                    disabled={f.done}
                    className="w-36 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-xs text-surface-800/60 disabled:opacity-50"
                  >
                    <option value="">Gallery</option>
                    {collections.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    value={f.tags}
                    onChange={(e) => updateFile(i, { tags: e.target.value })}
                    disabled={f.done}
                    className="flex-1 min-w-[120px] bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-xs text-surface-800/60 placeholder:text-surface-800/30 disabled:opacity-50"
                  />
                  <input
                    type="text"
                    placeholder="Medium"
                    value={f.medium}
                    onChange={(e) => updateFile(i, { medium: e.target.value })}
                    disabled={f.done}
                    className="w-28 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-xs text-surface-800/60 placeholder:text-surface-800/30 disabled:opacity-50"
                  />
                  <input
                    type="text"
                    placeholder="Year"
                    value={f.year}
                    onChange={(e) => updateFile(i, { year: e.target.value })}
                    disabled={f.done}
                    className="w-16 bg-transparent border-b border-surface-300/30 focus:border-accent outline-none py-1 text-xs text-surface-800/60 placeholder:text-surface-800/30 disabled:opacity-50"
                  />
                </div>
                {f.error && (
                  <p className="text-red-500 text-xs">{f.error}</p>
                )}
              </div>
              <div className="flex items-start">
                {f.done ? (
                  <Check className="text-green-500" size={20} />
                ) : f.uploading ? (
                  <Loader2 className="text-accent animate-spin" size={20} />
                ) : (
                  <button
                    onClick={() => removeFile(i)}
                    className="p-1 text-surface-800/30 hover:text-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="flex gap-3">
            {hasPending && (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                {submitting && <Loader2 className="animate-spin" size={16} />}
                {submitting ? "Uploading..." : `Upload ${files.filter((f) => !f.done).length} piece${files.filter((f) => !f.done).length === 1 ? "" : "s"}`}
              </button>
            )}
            {allDone && (
              <button
                onClick={() => setFiles([])}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                All uploaded! Clear & add more
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
