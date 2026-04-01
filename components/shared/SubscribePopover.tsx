"use client";

export interface SubscribeConfig {
  frequency: "daily" | "weekly";
  email: string;
}

export function SubscribePopover({
  config,
  onChange,
}: {
  config: SubscribeConfig | null;
  onChange: (c: SubscribeConfig | null) => void;
}) {
  if (config) {
    return (
      <button
        type="button"
        onClick={() => onChange(null)}
        className="text-[10px] font-medium text-green-600 bg-green-50 border border-green-200 rounded-full px-3 py-1 cursor-pointer hover:bg-green-100 transition-colors"
      >
        ✓ Subscribed ({config.frequency})
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onChange({ frequency: "weekly", email: "me@example.com" })}
      className="text-[10px] font-medium text-muted-foreground bg-muted border border-border rounded-full px-3 py-1 cursor-pointer hover:bg-gray-100 transition-colors"
    >
      Subscribe
    </button>
  );
}
