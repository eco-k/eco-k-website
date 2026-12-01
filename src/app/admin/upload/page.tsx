import UploadZone from "@/components/UploadZone";

export default function UploadPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-display font-bold text-surface-950 mb-1">
        Upload Art
      </h1>
      <p className="text-surface-800/40 text-sm mb-8">
        Drag and drop your images, fill in the details, and hit upload.
      </p>
      <UploadZone />
    </div>
  );
}
