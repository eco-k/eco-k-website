"use client";

interface Props {
  tags: string[];
  selected: string | null;
  onSelect: (tag: string | null) => void;
}

export default function TagFilter({ tags, selected, onSelect }: Props) {
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect(null)}
        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
          selected === null
            ? "bg-accent text-white"
            : "bg-surface-200/50 text-surface-800/60 hover:bg-surface-200 hover:text-surface-950"
        }`}
      >
        All
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          onClick={() => onSelect(tag === selected ? null : tag)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            tag === selected
              ? "bg-accent text-white"
              : "bg-surface-200/50 text-surface-800/60 hover:bg-surface-200 hover:text-surface-950"
          }`}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
