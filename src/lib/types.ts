export interface Artwork {
  id: string;
  title: string;
  description: string;
  image_path: string;
  tags: string[];
  collection: string;
  medium: string;
  year: number | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  display_order: number;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface UploadingFile {
  file: File;
  preview: string;
  title: string;
  description: string;
  tags: string;
  collection: string;
  medium: string;
  year: string;
  uploading: boolean;
  done: boolean;
  error: string;
}
