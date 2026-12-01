export function getImageUrl(
  supabaseUrl: string,
  path: string,
  options?: { width?: number; height?: number; quality?: number }
): string {
  if (options?.width || options?.height) {
    const params = new URLSearchParams();
    if (options.width) params.set("width", String(options.width));
    if (options.height) params.set("height", String(options.height));
    params.set("resize", "contain");
    if (options.quality) params.set("quality", String(options.quality));
    return `${supabaseUrl}/storage/v1/render/image/public/artworks/${path}?${params}`;
  }
  return `${supabaseUrl}/storage/v1/object/public/artworks/${path}`;
}

export function getFullImageUrl(supabaseUrl: string, path: string): string {
  return `${supabaseUrl}/storage/v1/object/public/artworks/${path}`;
}

export function getThumbnailUrl(supabaseUrl: string, path: string): string {
  return getImageUrl(supabaseUrl, path, { width: 600, quality: 80 });
}
