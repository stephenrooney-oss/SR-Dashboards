"use client";

import type { IcHeroMetric } from "./ic-types";

export function IcHeroSection({ metrics }: { metrics: IcHeroMetric[] }) {
  return (
    <div className="grid grid-cols-4 gap-3 mb-5">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="rounded-xl border border-border bg-card px-5 py-4 shadow-sm"
        >
          <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
            {m.label}
          </div>
          <div className="text-2xl font-bold text-foreground mt-1">{m.value}</div>
          {m.delta && (
            <div
              className="text-[11px] mt-0.5 font-medium"
              style={{
                color:
                  m.deltaDir === "up"
                    ? "var(--color-success, #22c55e)"
                    : m.deltaDir === "down"
                      ? "var(--color-error, #ef4444)"
                      : "var(--muted-foreground)",
              }}
            >
              {m.deltaDir === "up" ? "↑ " : m.deltaDir === "down" ? "↓ " : ""}
              {m.delta}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
