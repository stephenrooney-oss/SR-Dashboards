"use client";

export function IcFilterStrip({
  filters,
  active,
  onFilter,
}: {
  filters: string[];
  active: string;
  onFilter: (f: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 mb-5 overflow-x-auto pb-1">
      {filters.map((f) => (
        <button
          key={f}
          type="button"
          onClick={() => onFilter(f)}
          className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
            active === f
              ? "bg-gray-900 text-white border-gray-900"
              : "bg-card text-muted-foreground border-border hover:border-gray-300 hover:text-foreground"
          }`}
        >
          {f}
        </button>
      ))}
    </div>
  );
}
