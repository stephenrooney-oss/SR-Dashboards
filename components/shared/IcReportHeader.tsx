"use client";

import type { IcPeriod } from "./ic-types";
import { SubscribePopover, type SubscribeConfig } from "./SubscribePopover";

export function IcReportHeader({
  reportName,
  period,
  onPeriodChange,
  subscribeConfig,
  onSubscribeChange,
}: {
  reportName: string;
  period: IcPeriod;
  onPeriodChange: (p: IcPeriod) => void;
  subscribeConfig: SubscribeConfig | null;
  onSubscribeChange: (c: SubscribeConfig | null) => void;
}) {
  return (
    <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
      <div>
        <h1 className="text-lg font-bold text-foreground">{reportName}</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Generated {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-full border border-border overflow-hidden">
          {(["D", "W"] as IcPeriod[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPeriodChange(p)}
              className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                period === p
                  ? "bg-gray-900 text-white"
                  : "bg-card text-muted-foreground hover:bg-gray-50"
              }`}
            >
              {p === "D" ? "Daily" : "Weekly"}
            </button>
          ))}
        </div>
        <SubscribePopover config={subscribeConfig} onChange={onSubscribeChange} />
      </div>
    </div>
  );
}
