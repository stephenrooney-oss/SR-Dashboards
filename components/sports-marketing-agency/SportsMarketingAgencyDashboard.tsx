"use client";

import React, { useMemo, useState } from "react";

import { DS } from "@/components/shared/dashboard-tokens";
import type { IcPeriod } from "@/components/shared/ic-types";
import { IcFilterStrip } from "@/components/shared/IcFilterStrip";
import { IcHeroSection } from "@/components/shared/IcHeroSection";
import { IcReportHeader } from "@/components/shared/IcReportHeader";
import type { SubscribeConfig } from "@/components/shared/SubscribePopover";
import type { Mandate, SalesRep, StageKey } from "./data/mock";
import {
  MANDATES,
  SALES_TEAM,
  STAGE_CONFIG,
  STAGE_BENCHMARKS,
  HERO_METRICS_D,
  HERO_METRICS_W,
  parseValue,
  formatValue,
  daysUntilDeadline,
  ACTIVITY_REPS,
  ACTIVITY_WEEKS,
  ACTIVITY_HEATMAP,
  ACTIVITY_TYPES,
  ACCOUNT_JOURNEY,
  RESPONSE_RATES,
  RESPONSE_BY_INDUSTRY,
  PIPELINE_SNAPSHOTS,
  CONTACT_GAPS,
  MANDATE_ROI,
} from "./data/mock";

// ─── Filter tabs ─────────────────────────────────────────────────────────────

const VIEW_TABS = [
  "Mandates & Rights",
  "Sales Team",
  "Pipeline Flow",
  "Deal Velocity",
  "Rep Activity",
  "Account Journey",
  "Response Rates",
  "Pipeline Movement",
  "Contact Gaps",
  "Mandate ROI",
];

const SORT_OPTIONS = ["Deadline", "Health (worst first)", "Value"] as const;
type SortKey = "deadline" | "health" | "value";
const SORT_MAP: Record<string, SortKey> = {
  Deadline: "deadline",
  "Health (worst first)": "health",
  Value: "value",
};

// ─── Shared micro-components ─────────────────────────────────────────────────

function HealthGauge({ score, size = 40 }: { score: number; size?: number }): React.ReactElement {
  const color = score >= 70 ? "#22c55e" : score >= 50 ? "#d97706" : "#ef4444";
  const r = (size / 40) * 17;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--border)" strokeWidth="3" />
        <circle
          cx="20" cy="20" r="17" fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 20 20)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center text-[11px] font-bold"
        style={{ color }}
      >
        {score}
      </div>
    </div>
  );
}

function StagePill({ stage }: { stage: StageKey }): React.ReactElement {
  const cfg = STAGE_CONFIG[stage] ?? STAGE_CONFIG.targeting;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap"
      style={{ background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
    >
      {cfg.label}
    </span>
  );
}

function DaysTag({ days, warning }: { days: number; warning?: boolean }): React.ReactElement {
  const color =
    days > 30 ? "var(--color-error, #ef4444)" : days > 14 ? "var(--color-warning, #d97706)" : "var(--muted-foreground)";
  return (
    <span className={`text-[11px] font-medium ${warning ? "font-bold" : ""}`} style={{ color }}>
      {days}d
    </span>
  );
}

// ─── Mandates & Rights view ──────────────────────────────────────────────────

function MandateCard({
  m,
  expanded,
  onToggle,
}: {
  m: Mandate;
  expanded: boolean;
  onToggle: () => void;
}): React.ReactElement {
  const dtd = daysUntilDeadline(m.deadline);
  const totalVal = m.rights.reduce((s, r) => s + parseValue(r.value), 0);
  const urgent = dtd < 21;

  return (
    <div
      className={`${DS.card} overflow-hidden transition-all`}
      style={urgent ? { borderColor: "var(--color-error, #ef4444)", borderWidth: 1 } : undefined}
    >
      {/* Header row */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full grid items-center gap-3 px-5 py-3 cursor-pointer transition-colors hover:bg-muted/50"
        style={{ gridTemplateColumns: "2fr 1fr 80px 100px 100px 60px 32px" }}
      >
        <div className="flex items-center gap-3 text-left">
          <HealthGauge score={m.healthScore} />
          <div>
            <div className="text-sm font-semibold text-foreground">{m.property}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] text-muted-foreground">{m.type}</span>
              <span
                className={`text-[9px] font-semibold px-1.5 py-px rounded ${
                  m.mandateType === "Exclusive"
                    ? "bg-violet-100 text-violet-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {m.mandateType}
              </span>
            </div>
          </div>
        </div>
        <div className="text-[11px] text-muted-foreground text-left">{m.scope}</div>
        <div className="text-left">
          <div className="text-sm font-bold text-foreground">{m.rights.length}</div>
          <div className="text-[9px] text-muted-foreground">open rights</div>
        </div>
        <div className="text-left">
          <div className="text-sm font-bold" style={{ color: "var(--primary)" }}>
            {formatValue(totalVal)}
          </div>
          <div className="text-[9px] text-muted-foreground">total value</div>
        </div>
        {/* Mini funnel bars */}
        <div className="flex items-end gap-0.5 h-6">
          {([
            { v: m.targetList, color: "#64748b", label: "target" },
            { v: m.qualified, color: "#3b82f6", label: "qualified" },
            { v: m.firstMeetings, color: "#8b5cf6", label: "meetings" },
            { v: m.proposalsSent, color: "#f59e0b", label: "proposals" },
            { v: m.closed, color: "#22c55e", label: "closed" },
          ]).map(
            (bar) => (
              <div
                key={bar.label}
                className="rounded-sm"
                style={{
                  width: 8,
                  height: Math.max(2, (bar.v / Math.max(m.targetList, 1)) * 24),
                  background: bar.color,
                  opacity: bar.v > 0 ? 1 : 0.15,
                }}
              />
            ),
          )}
        </div>
        <div>
          <span
            className="text-[11px] font-semibold"
            style={{
              color:
                dtd < 21
                  ? "var(--color-error, #ef4444)"
                  : dtd < 45
                    ? "var(--color-warning, #d97706)"
                    : "var(--muted-foreground)",
            }}
          >
            {dtd}d
          </span>
        </div>
        <span
          className="text-xs text-muted-foreground transition-transform text-center"
          style={{ transform: expanded ? "rotate(180deg)" : "none" }}
        >
          ▾
        </span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-border px-5 pb-4 pt-3 space-y-4">
          {/* Rights table */}
          <div>
            {m.rights.map((r, ri) => (
              <div
                key={r.name}
                className={`grid items-center gap-3 py-2.5 ${ri < m.rights.length - 1 ? "border-b border-border" : ""}`}
                style={{ gridTemplateColumns: "2fr 100px 90px 1fr 80px 70px" }}
              >
                <span className="text-sm font-semibold text-foreground">{r.name}</span>
                <StagePill stage={r.status} />
                <span className="text-sm font-bold" style={{ color: "var(--primary)" }}>
                  {r.value}
                </span>
                <span className="text-[11px] text-muted-foreground">{r.assignee}</span>
                <DaysTag days={r.daysInStage} warning={r.daysInStage > 30} />
                <span className="text-[10px] text-muted-foreground">
                  {r.lastActivity
                    ? new Date(r.lastActivity).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })
                    : "—"}
                </span>
              </div>
            ))}
          </div>

          {/* Exclusions + Funnel */}
          <div className="flex gap-6">
            {m.industryExclusions.length > 0 && (
              <div className="flex-1">
                <div className={DS.kpi.label}>Industry Exclusions</div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {m.industryExclusions.map((ex) => (
                    <span
                      key={ex}
                      className="inline-flex items-center rounded px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        background: "var(--color-error-subtle, #fef2f2)",
                        color: "var(--color-error, #ef4444)",
                        border: "1px solid rgba(239,68,68,0.15)",
                      }}
                    >
                      ✕ {ex}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <div className={DS.kpi.label}>Prospecting Funnel</div>
              <div className="flex gap-4 mt-1">
                {[
                  { l: "Target", v: m.targetList },
                  { l: "Qual.", v: m.qualified },
                  { l: "Mtg", v: m.firstMeetings },
                  { l: "Prop.", v: m.proposalsSent },
                  { l: "Won", v: m.closed },
                ].map((f) => (
                  <div key={f.l} className="text-center">
                    <div className="text-sm font-bold text-foreground">{f.v}</div>
                    <div className="text-[9px] text-muted-foreground">{f.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MandatesView(): React.ReactElement {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("deadline");

  const sorted = useMemo(() => {
    const list = [...MANDATES];
    switch (sortBy) {
      case "deadline":
        list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        break;
      case "health":
        list.sort((a, b) => a.healthScore - b.healthScore);
        break;
      case "value": {
        list.sort(
          (a, b) =>
            b.rights.reduce((s, r) => s + parseValue(r.value), 0) -
            a.rights.reduce((s, r) => s + parseValue(r.value), 0),
        );
        break;
      }
    }
    return list;
  }, [sortBy]);

  return (
    <>
      {/* Sort strip */}
      <div className="flex items-center gap-2 mb-4">
        <span className={DS.kpi.label}>Sort by</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setSortBy(SORT_MAP[opt])}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              sortBy === SORT_MAP[opt]
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-card text-muted-foreground border-border hover:border-gray-300 hover:text-foreground"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {sorted.map((m) => (
          <MandateCard
            key={m.id}
            m={m}
            expanded={expandedId === m.id}
            onToggle={() => setExpandedId(expandedId === m.id ? null : m.id)}
          />
        ))}
      </div>
    </>
  );
}

// ─── Sales Team view ─────────────────────────────────────────────────────────

function ActivityBar({ pct }: { pct: number }): React.ReactElement {
  const color =
    pct >= 80 ? "var(--color-success, #22c55e)" : pct >= 60 ? "var(--color-warning, #d97706)" : "var(--color-error, #ef4444)";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--muted)" }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[11px] font-medium" style={{ color }}>{pct}%</span>
    </div>
  );
}

function RepCard({ rep }: { rep: SalesRep }): React.ReactElement {
  return (
    <div className={`${DS.card} px-5 py-4`}>
      <div className="grid items-center gap-4" style={{ gridTemplateColumns: "2fr repeat(6, 1fr)" }}>
        <div>
          <div className="text-sm font-semibold text-foreground">{rep.name}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-muted-foreground">{rep.role}</span>
            <span
              className={`text-[9px] font-semibold px-1.5 py-px rounded ${
                rep.location === "Zug"
                  ? "bg-blue-50 text-blue-600"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {rep.location}
            </span>
          </div>
        </div>
        <Metric label="Active Rights" value={String(rep.activeRights)} />
        <Metric label="Pipeline" value={rep.pipeline} highlight />
        <Metric label="1st Meetings" value={String(rep.meetings)} sub="this quarter" />
        <Metric label="Proposals" value={String(rep.proposals)} sub="sent" />
        <Metric
          label="Win Rate"
          value={rep.winRate}
          highlight={rep.winRate !== "—"}
          highlightColor={
            rep.winRate !== "—" && parseInt(rep.winRate) >= 30
              ? "var(--color-success, #22c55e)"
              : "var(--color-warning, #d97706)"
          }
        />
        <div>
          <div className={DS.kpi.label}>Activity</div>
          <ActivityBar pct={rep.activity} />
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  sub,
  highlight,
  highlightColor,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  highlightColor?: string;
}): React.ReactElement {
  return (
    <div>
      <div className={DS.kpi.label}>{label}</div>
      <div
        className="text-lg font-bold leading-tight"
        style={{ color: highlight ? highlightColor ?? "var(--primary)" : "var(--foreground)" }}
      >
        {value}
      </div>
      {sub && <div className="text-[9px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function TeamView(): React.ReactElement {
  return (
    <>
      <div className="space-y-3 mb-5">
        {SALES_TEAM.map((rep) => (
          <RepCard key={rep.name} rep={rep} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className={`${DS.card} px-5 py-4`}>
          <div className={`${DS.kpi.label} mb-2`}>Capacity Distribution</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Zug:</strong> 3 reps · 8 active rights · €4.97M
            pipeline
            <br />
            <strong className="text-foreground">Germany:</strong> 2 reps · 5 active rights · €4.78M
            pipeline
            <br />
            <span className="text-muted-foreground/70">
              Germany reps carry higher value per person but lower meeting volume
            </span>
          </div>
        </div>
        <div className={`${DS.card} px-5 py-4`}>
          <div className={`${DS.kpi.label} mb-2`}>Bottleneck Alerts</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            <span style={{ color: "var(--color-error, #ef4444)" }}>●</span> Sebastian W. — 3
            rights, only 4 meetings. Köln stalled at targeting stage (45d).
            <br />
            <span style={{ color: "var(--color-warning, #d97706)" }}>●</span> Cristian T. —
            Hoffenheim sleeve 60d without advancement. Needs reassignment or escalation.
          </div>
        </div>
        <div className={`${DS.card} px-5 py-4`}>
          <div className={`${DS.kpi.label} mb-2`}>Outreach Quality</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            <span style={{ color: "var(--color-warning, #d97706)" }}>⚠</span> Team-wide: outreach
            emails remain standardised. Missing &quot;why now&quot; personalisation across all reps.
            <br />
            <span className="text-muted-foreground/60">
              Scoring-backed outreach converts at 2.1× the rate of standard approaches.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Pipeline Flow view ──────────────────────────────────────────────────────

function PipelineView(): React.ReactElement {
  const allRights = MANDATES.flatMap((m) => m.rights);

  const stages = useMemo(
    () =>
      (Object.entries(STAGE_CONFIG) as [StageKey, (typeof STAGE_CONFIG)[StageKey]][])
        .sort(([, a], [, b]) => a.order - b.order)
        .map(([key, cfg]) => {
          const rights = allRights.filter((r) => r.status === key);
          const value = rights.reduce((s, r) => s + parseValue(r.value), 0);
          return { key, ...cfg, rights, value };
        }),
    [allRights],
  );

  return (
    <>
      {/* Kanban columns */}
      <div className="grid gap-3 mb-5" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}>
        {stages.map((stage) => (
          <div key={stage.key} className={`${DS.card} overflow-hidden`}>
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-block w-2 h-2 rounded-full" style={{ background: stage.color }} />
                  <span className="text-[11px] font-bold text-foreground/70">{stage.label}</span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{formatValue(stage.value)}</div>
              </div>
              <span
                className="flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold"
                style={{ background: `${stage.color}18`, color: stage.color }}
              >
                {stage.rights.length}
              </span>
            </div>
            <div className="p-2 space-y-1.5 min-h-[100px]">
              {stage.rights.map((r) => {
                const mandate = MANDATES.find((m) => m.rights.includes(r));
                return (
                  <div key={r.name} className={`${DS.card} px-3 py-2.5`}>
                    <div className="text-[11px] font-semibold text-foreground leading-snug">{r.name}</div>
                    <div className="text-[9px] text-muted-foreground mb-1.5">{mandate?.property}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold" style={{ color: "var(--primary)" }}>
                        {r.value}
                      </span>
                      <DaysTag days={r.daysInStage} warning={r.daysInStage > 30} />
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-1">{r.assignee}</div>
                  </div>
                );
              })}
              {stage.rights.length === 0 && (
                <div className="py-6 text-center text-[10px] text-muted-foreground/50">No deals</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Conversion rates */}
      <div className={`${DS.card} px-5 py-4`}>
        <div className={DS.sectionTitle}>Stage Conversion Rates</div>
        <div className="flex items-center">
          {stages
            .filter((s) => s.rights.length > 0 || s.key === "closed")
            .map((s, i, arr) => (
              <React.Fragment key={s.key}>
                <div className="text-center px-4">
                  <div className="text-xl font-bold" style={{ color: s.color }}>
                    {s.rights.length}
                  </div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">{s.label}</div>
                </div>
                {i < arr.length - 1 && (
                  <div className="text-center px-1.5">
                    <div className="text-sm text-muted-foreground/30">→</div>
                    <div className="text-[9px] text-muted-foreground/50">
                      {arr[i + 1].rights.length > 0 && s.rights.length > 0
                        ? `${Math.round((arr[i + 1].rights.length / s.rights.length) * 100)}%`
                        : "0%"}
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}
        </div>
      </div>
    </>
  );
}

// ─── Deal Velocity view ──────────────────────────────────────────────────────

function VelocityView(): React.ReactElement {
  const allRights = MANDATES.flatMap((m) => m.rights);
  const staleDeals = useMemo(
    () => allRights.filter((r) => r.daysInStage > 30).sort((a, b) => b.daysInStage - a.daysInStage),
    [allRights],
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-4 mb-5">
        {/* Avg days in stage */}
        <div className={`${DS.card} px-5 py-4`}>
          <div className={DS.sectionTitle}>Average Days in Stage</div>
          <div className="space-y-3">
            {(Object.entries(STAGE_CONFIG) as [StageKey, (typeof STAGE_CONFIG)[StageKey]][])
              .filter(([k]) => k !== "closed")
              .sort(([, a], [, b]) => a.order - b.order)
              .map(([key, cfg]) => {
                const rights = allRights.filter((r) => r.status === key);
                const avg =
                  rights.length > 0
                    ? Math.round(rights.reduce((s, r) => s + r.daysInStage, 0) / rights.length)
                    : 0;
                const bench = STAGE_BENCHMARKS[key] ?? 14;
                const over = avg > bench;
                return (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-20 text-right text-[11px] text-muted-foreground">
                      {cfg.label}
                    </div>
                    <div className="flex-1 relative">
                      <div
                        className="h-5 rounded overflow-hidden"
                        style={{ background: "var(--muted)" }}
                      >
                        <div
                          className="h-full rounded flex items-center pl-2"
                          style={{
                            width: `${Math.min((avg / 60) * 100, 100)}%`,
                            minWidth: avg > 0 ? 36 : 0,
                            background: over
                              ? `linear-gradient(90deg, ${cfg.color}88, var(--color-error, #ef4444)88)`
                              : `${cfg.color}66`,
                          }}
                        >
                          <span className="text-[11px] font-bold text-white">{avg}d</span>
                        </div>
                      </div>
                      <div
                        className="absolute top-0 bottom-0 w-px"
                        style={{
                          left: `${(bench / 60) * 100}%`,
                          background: "var(--foreground)",
                          opacity: 0.2,
                        }}
                      />
                    </div>
                    <div className="w-14 text-[9px] text-muted-foreground">{bench}d bench</div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Stale deals */}
        <div className={`${DS.card} px-5 py-4`}>
          <div className="flex items-center gap-2 mb-4">
            <span className={DS.sectionTitle}>Stale Deals — Over Benchmark</span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                background: "var(--color-error-subtle, #fef2f2)",
                color: "var(--color-error, #ef4444)",
              }}
            >
              {staleDeals.length} flagged
            </span>
          </div>
          <div className="space-y-2">
            {staleDeals.map((r) => {
              const mandate = MANDATES.find((m) => m.rights.includes(r));
              return (
                <div
                  key={r.name}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{
                    background: "var(--color-error-subtle, #fef2f2)",
                    border: "1px solid rgba(239,68,68,0.1)",
                  }}
                >
                  <span
                    className="text-sm font-bold w-9 text-center"
                    style={{ color: "var(--color-error, #ef4444)" }}
                  >
                    {r.daysInStage}d
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground">{r.name}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {mandate?.property} · {r.assignee}
                    </div>
                  </div>
                  <StagePill stage={r.status} />
                  <span className="text-sm font-bold" style={{ color: "var(--primary)" }}>
                    {r.value}
                  </span>
                </div>
              );
            })}
            {staleDeals.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground/50">
                No stale deals — pipeline is moving
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Health & Deadline Risk Matrix */}
      <div className={`${DS.card} px-5 py-4`}>
        <div className={DS.sectionTitle}>Mandate Health & Deadline Risk Matrix</div>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          {MANDATES.filter((m) => m.healthScore > 0)
            .sort((a, b) => a.healthScore - b.healthScore)
            .map((m) => {
              const dtd = daysUntilDeadline(m.deadline);
              const risk =
                m.healthScore < 50 && dtd < 60 ? "critical" : m.healthScore < 60 ? "warning" : "ok";
              return (
                <div
                  key={m.id}
                  className="rounded-lg px-4 py-3"
                  style={{
                    background:
                      risk === "critical"
                        ? "var(--color-error-subtle, #fef2f2)"
                        : "var(--muted)",
                    border: `1px solid ${
                      risk === "critical"
                        ? "rgba(239,68,68,0.15)"
                        : risk === "warning"
                          ? "rgba(217,119,6,0.15)"
                          : "var(--border)"
                    }`,
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-sm font-bold text-foreground">{m.property}</div>
                      <div className="text-[10px] text-muted-foreground">{m.type}</div>
                    </div>
                    <HealthGauge score={m.healthScore} size={34} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div>
                      <span className="text-muted-foreground">Deadline:</span>
                      <div
                        className="font-semibold"
                        style={{
                          color: dtd < 30 ? "var(--color-error, #ef4444)" : "var(--foreground)",
                        }}
                      >
                        {dtd}d
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Conversion:</span>
                      <div className="font-semibold text-foreground">
                        {m.targetList > 0
                          ? `${Math.round((m.proposalsSent / m.targetList) * 100)}%`
                          : "—"}
                        <span className="text-muted-foreground"> to proposal</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </>
  );
}

// ─── Shared CRM helpers ──────────────────────────────────────────────────────

function SourceBadge({ type }: { type: "d365" | "cred" | "both" }): React.ReactElement {
  if (type === "d365")
    return <span className="text-[8px] font-bold px-1.5 py-px rounded bg-gray-100 text-gray-500">D365</span>;
  if (type === "cred")
    return <span className="text-[8px] font-bold px-1.5 py-px rounded bg-orange-50 text-orange-700">CRED</span>;
  return (
    <span className="flex gap-1">
      <span className="text-[8px] font-bold px-1.5 py-px rounded bg-gray-100 text-gray-500">D365</span>
      <span className="text-[8px] font-bold px-1.5 py-px rounded bg-orange-50 text-orange-700">CRED</span>
    </span>
  );
}

function SectionHeader({ children, source }: { children: React.ReactNode; source?: "d365" | "cred" | "both" }): React.ReactElement {
  return (
    <div className="flex justify-between items-center mb-3.5">
      <span className={DS.sectionTitle}>{children}</span>
      {source && <SourceBadge type={source} />}
    </div>
  );
}

function KpiCard({ label, value, sub, warn }: { label: string; value: string | number; sub?: string; warn?: boolean }): React.ReactElement {
  return (
    <div className={DS.kpi.cell}>
      <div className={DS.kpi.label}>{label}</div>
      <div className={DS.kpi.value}>{value}</div>
      {sub && (
        <div className={`${DS.kpi.subtitle} ${warn ? "text-red-500" : ""}`}>
          {warn ? "↓ " : ""}{sub}
        </div>
      )}
    </div>
  );
}

function ProgressBar({ value, max, color = "var(--primary)", h = 6 }: { value: number; max: number; color?: string; h?: number }): React.ReactElement {
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ background: "var(--muted)", height: h }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min((value / max) * 100, 100)}%`, background: color }} />
    </div>
  );
}

const fmtEuro = (v: number): string =>
  v >= 1_000_000 ? `€${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `€${Math.round(v / 1_000)}K` : `€${v}`;

const pctStr = (v: number): string => `${v.toFixed(1)}%`;

const colorForRate = (rate: number, good: number, mid: number): string =>
  rate > good ? "var(--color-success, #22c55e)" : rate > mid ? "var(--color-warning, #d97706)" : "var(--color-error, #ef4444)";

// ─── VIEW: Rep Activity ──────────────────────────────────────────────────────

function RepActivityView(): React.ReactElement {
  const maxVal = Math.max(...ACTIVITY_HEATMAP.flat());

  return (
    <>
      <div className={DS.kpi.grid4 + " mb-5"}>
        <KpiCard label="Total CRM Activities (Q1)" value="245" sub="Across 6 reps · 10 weeks" />
        <KpiCard label="Most Active Rep" value="Sezen A." sub="71 activities · 94% activity score" />
        <KpiCard label="Avg Weekly Activity" value="24.5" sub="per rep" />
        <KpiCard label="Lowest Activity" value="Sebastian W." sub="27 total · declining trend" warn />
      </div>

      {/* Heatmap */}
      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader source="d365">Weekly Activity by Rep</SectionHeader>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={`${DS.table.headerCell} text-left`}>Rep</th>
                {ACTIVITY_WEEKS.map((w) => (
                  <th key={w} className="px-1.5 py-2.5 text-center text-[9px] font-semibold text-muted-foreground uppercase tracking-wide">{w}</th>
                ))}
                <th className={`${DS.table.headerCell} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody>
              {ACTIVITY_REPS.map((rep, ri) => {
                const row = ACTIVITY_HEATMAP[ri];
                const total = row.reduce((a, b) => a + b, 0);
                const trend = row[row.length - 1] - row[row.length - 3];
                return (
                  <tr key={rep} className={DS.table.row}>
                    <td className={DS.table.cellPad}>
                      <span className="text-xs font-semibold text-foreground">{rep}</span>
                    </td>
                    {row.map((val, wi) => {
                      const intensity = val / maxVal;
                      const bg = intensity > 0.8 ? "#dcfce7" : intensity > 0.5 ? "#f0fdf4" : intensity > 0.3 ? "#fffbeb" : "#fef2f2";
                      const clr = intensity > 0.8 ? "#16a34a" : intensity > 0.5 ? "#15803d" : intensity > 0.3 ? "#d97706" : "#dc2626";
                      return (
                        <td key={ACTIVITY_WEEKS[wi]} className="px-1 py-1.5 text-center">
                          <span
                            className="inline-flex items-center justify-center w-8 h-7 rounded text-[10px] font-semibold"
                            style={{ background: bg, color: clr }}
                          >
                            {val}
                          </span>
                        </td>
                      );
                    })}
                    <td className={`${DS.table.cellPad} text-right`}>
                      <span className="text-sm font-bold text-foreground">{total}</span>
                      <span
                        className="ml-1.5 text-[10px]"
                        style={{ color: trend > 0 ? "#16a34a" : trend < -3 ? "#dc2626" : "var(--muted-foreground)" }}
                      >
                        {trend > 0 ? "↑" : trend < -3 ? "↓" : "→"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Type Breakdown */}
      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader source="d365">Activity Breakdown by Type</SectionHeader>
        {ACTIVITY_TYPES.map((a) => (
          <div key={a.rep} className="grid items-center gap-3 py-2.5 border-b border-border last:border-b-0" style={{ gridTemplateColumns: "140px 1fr 60px" }}>
            <span className="text-xs font-semibold text-foreground">{a.rep}</span>
            <div className="flex h-5 rounded overflow-hidden">
              {[
                { val: a.emails, bg: "#93c5fd", fg: "#1e40af" },
                { val: a.meetings, bg: "#c4b5fd", fg: "#5b21b6" },
                { val: a.calls, bg: "#86efac", fg: "#166534" },
                { val: a.notes, bg: "#fde68a", fg: "#92400e" },
              ].map(({ val, bg, fg }) => (
                <div
                  key={bg}
                  className="flex items-center justify-center text-[8px] font-bold"
                  style={{ width: `${(val / a.total) * 100}%`, background: bg, color: fg }}
                >
                  {val}
                </div>
              ))}
            </div>
            <span className="text-sm font-bold text-foreground text-right">{a.total}</span>
          </div>
        ))}
        <div className="flex gap-4 mt-3">
          {[
            { l: "Emails", c: "#93c5fd" },
            { l: "Meetings", c: "#c4b5fd" },
            { l: "Calls", c: "#86efac" },
            { l: "Notes", c: "#fde68a" },
          ].map((x) => (
            <div key={x.l} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="inline-block w-2 h-2 rounded-sm" style={{ background: x.c }} />
              {x.l}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── VIEW: Account Journey ───────────────────────────────────────────────────

const EVENT_STYLE: Record<string, { bg: string; fg: string; dot: string }> = {
  email: { bg: "#dbeafe", fg: "#1d4ed8", dot: "#3b82f6" },
  meeting: { bg: "#ede9fe", fg: "#7c3aed", dot: "#7c3aed" },
  stage: { bg: "#fef2f2", fg: "#dc2626", dot: "#dc2626" },
  cred: { bg: "#fff3e0", fg: "#e65100", dot: "#f59e0b" },
  note: { bg: "#f3f4f6", fg: "#6b7280", dot: "#6b7280" },
  crm: { bg: "#f3f4f6", fg: "#6b7280", dot: "#9ca3af" },
};

function AccountJourneyView(): React.ReactElement {
  const a = ACCOUNT_JOURNEY;
  return (
    <>
      {/* Account Header */}
      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <div className="flex justify-between items-start">
          <div>
            <div className="text-xl font-bold text-foreground">{a.company}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{a.industry} · {a.hq} · Revenue: {a.revenue}</div>
          </div>
          <SourceBadge type="both" />
        </div>
        <div className="grid grid-cols-6 gap-3 mt-4">
          {[
            { l: "Mandate", v: a.mandate },
            { l: "Right", v: a.right },
            { l: "Stage", v: a.currentStage, color: "var(--color-error, #ef4444)" },
            { l: "Value", v: a.estimatedValue, color: "var(--primary)" },
            { l: "Cred Score", v: String(a.credScore), color: "var(--color-success, #22c55e)" },
            { l: "Days in Pipeline", v: String(a.daysInPipeline) },
          ].map((m) => (
            <div key={m.l}>
              <div className={DS.kpi.label}>{m.l}</div>
              <div className="text-xs font-semibold" style={m.color ? { color: m.color } : undefined}>{m.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader source="both">Full Account Timeline</SectionHeader>
        <div className="relative pl-6">
          <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-border" />
          {a.timeline.map((ev) => {
            const style = EVENT_STYLE[ev.type] ?? EVENT_STYLE.crm;
            return (
              <div key={`${ev.date}-${ev.type}`} className="relative pb-4 flex gap-3">
                <div className="absolute -left-[17px] top-1 w-3 h-3 rounded-full border-2 border-white z-10" style={{ background: style.dot }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] text-muted-foreground w-14 flex-shrink-0">
                      {new Date(ev.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" })}
                    </span>
                    <span
                      className="text-[9px] font-semibold uppercase px-1.5 py-px rounded"
                      style={{ background: style.bg, color: style.fg }}
                    >
                      {ev.type === "stage" ? "stage change" : ev.type}
                    </span>
                    {ev.replied && (
                      <span className="text-[8px] font-bold px-1.5 py-px rounded bg-green-50 text-green-600">REPLIED</span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-foreground">{ev.event}</div>
                  {ev.detail && <div className="text-[11px] text-muted-foreground mt-0.5">{ev.detail}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ─── VIEW: Response Rates ────────────────────────────────────────────────────

function ResponseRatesView(): React.ReactElement {
  const totalSent = RESPONSE_RATES.reduce((s, r) => s + r.emailsSent, 0);
  const avgReply = RESPONSE_RATES.reduce((s, r) => s + r.replyRate, 0) / RESPONSE_RATES.length;

  return (
    <>
      <div className={DS.kpi.grid4 + " mb-5"}>
        <KpiCard label="Total Emails Sent" value={totalSent.toLocaleString()} sub="Across all mandates" />
        <KpiCard label="Avg Reply Rate" value={pctStr(avgReply)} sub="Industry benchmark: 15-20%" />
        <KpiCard label="Scorecard-Backed Rate" value="27.9%" sub="vs Standard: 13.8%" />
        <KpiCard label="Reply → Meeting" value="39.1%" sub="of replies convert to meetings" />
      </div>

      {/* By Mandate */}
      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader source="d365">Response Rates by Mandate</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Mandate", "Method", "Emails Sent", "Replies", "Reply Rate", "Meetings", "Meeting Rate"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {RESPONSE_RATES.map((r) => (
          <div key={r.mandate} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0`}>
            <div className="flex-1 min-w-0 text-xs font-semibold text-foreground px-4">{r.mandate}</div>
            <div className="flex-1 min-w-0 px-4">
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded"
                style={{
                  background: r.method === "Scorecard-backed" ? "#fff3e0" : r.method === "Mixed" ? "#f3f4f6" : "var(--muted)",
                  color: r.method === "Scorecard-backed" ? "#e65100" : "var(--muted-foreground)",
                }}
              >
                {r.method}
              </span>
            </div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.emailsSent}</div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.replies}</div>
            <div className="flex-1 min-w-0 px-4">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <ProgressBar value={r.replyRate} max={40} color={colorForRate(r.replyRate, 25, 15)} h={8} />
                </div>
                <span className="text-[11px] font-bold w-10 flex-shrink-0" style={{ color: colorForRate(r.replyRate, 25, 15) }}>
                  {pctStr(r.replyRate)}
                </span>
              </div>
            </div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.meetingsBooked}</div>
            <div className="flex-1 min-w-0 text-xs px-4" style={{ color: "var(--primary)" }}>{pctStr(r.meetingRate)}</div>
          </div>
        ))}
      </div>

      {/* By Industry */}
      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader source="both">Reply Rate by Industry</SectionHeader>
        {[...RESPONSE_BY_INDUSTRY].sort((a, b) => b.rate - a.rate).map((ind) => (
          <div key={ind.industry} className="grid items-center gap-3 py-2 border-b border-border last:border-b-0" style={{ gridTemplateColumns: "180px 1fr 60px 60px" }}>
            <span className="text-xs font-medium text-foreground">{ind.industry}</span>
            <ProgressBar value={ind.rate} max={45} color={colorForRate(ind.rate, 30, 18)} h={10} />
            <span className="text-xs font-bold text-right" style={{ color: colorForRate(ind.rate, 30, 18) }}>{pctStr(ind.rate)}</span>
            <span className="text-[10px] text-muted-foreground text-right">{ind.sent} sent</span>
          </div>
        ))}
        <div className="mt-3 px-3.5 py-2.5 rounded-md" style={{ background: "#fffbeb", border: "1px solid #fde68a" }}>
          <span className="text-[11px]" style={{ color: "#92400e" }}>
            <strong>Insight:</strong> Crypto/Trading and Media sectors show 38%+ reply rates — significantly above baseline. FMCG and Traditional Manufacturing also outperform. Automotive and Financial Services underperform at ~12%.
          </span>
        </div>
      </div>
    </>
  );
}

// ─── VIEW: Pipeline Movement ─────────────────────────────────────────────────

function PipelineMovementView(): React.ReactElement {
  const first = PIPELINE_SNAPSHOTS[0];
  const last = PIPELINE_SNAPSHOTS[PIPELINE_SNAPSHOTS.length - 1];
  const maxVal = Math.max(...PIPELINE_SNAPSHOTS.map((s) => s.total));

  return (
    <>
      <div className={DS.kpi.grid4 + " mb-5"}>
        <KpiCard label="Pipeline Start (W1 Jan)" value={fmtEuro(first.total)} />
        <KpiCard label="Pipeline Now" value={fmtEuro(last.total)} sub={`+${fmtEuro(last.total - first.total)} growth`} />
        <KpiCard label="Deals Won" value={String(PIPELINE_SNAPSHOTS.reduce((s, p) => s + p.won, 0))} sub="this quarter" />
        <KpiCard label="Deals Lost" value={String(PIPELINE_SNAPSHOTS.reduce((s, p) => s + p.lost, 0))} sub={`${fmtEuro(1_400_000)} value lost`} warn />
      </div>

      {/* Bar chart */}
      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader source="d365">Pipeline Value — Weekly Snapshots</SectionHeader>
        <div className="flex items-end gap-1.5 pt-5" style={{ height: 220 }}>
          {PIPELINE_SNAPSHOTS.map((snap, i) => {
            const h = (snap.total / maxVal) * 170;
            const prev = i > 0 ? PIPELINE_SNAPSHOTS[i - 1].total : snap.total;
            const change = snap.total - prev;
            const barBg = snap.lost > 0
              ? "linear-gradient(to top, rgba(220,38,38,0.2), #93c5fd)"
              : snap.won > 0
                ? "linear-gradient(to top, rgba(22,163,74,0.25), #93c5fd)"
                : "#93c5fd";
            return (
              <div key={snap.week} className="flex-1 flex flex-col items-center gap-1">
                {change !== 0 && i > 0 && (
                  <span className="text-[8px] font-bold" style={{ color: change > 0 ? "#16a34a" : "#dc2626" }}>
                    {change > 0 ? "+" : ""}{fmtEuro(change)}
                  </span>
                )}
                <div
                  className="w-full rounded-t relative"
                  style={{ height: h, background: barBg }}
                >
                  <div className="absolute top-1.5 inset-x-0 text-center text-[9px] font-bold" style={{ color: "#1e40af" }}>
                    {fmtEuro(snap.total)}
                  </div>
                </div>
                <span className="text-[9px] text-muted-foreground">{snap.week}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Movement log table */}
      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader source="d365">Weekly Movement Log</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Week", "Total Pipeline", "Deals", "New Deals", "Won", "Lost", "Net Change"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {PIPELINE_SNAPSHOTS.map((snap, i) => {
          const prev = i > 0 ? PIPELINE_SNAPSHOTS[i - 1].total : snap.total;
          const change = snap.total - prev;
          return (
            <div key={snap.week} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0`}>
              <div className="flex-1 min-w-0 text-[11px] font-semibold text-foreground px-4">{snap.week}</div>
              <div className="flex-1 min-w-0 text-xs font-bold text-foreground px-4">{fmtEuro(snap.total)}</div>
              <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{snap.deals}</div>
              <div className="flex-1 min-w-0 px-4">
                {snap.newDeals > 0 && <span className="text-[10px] font-bold text-green-600">+{snap.newDeals}</span>}
              </div>
              <div className="flex-1 min-w-0 px-4">
                {snap.won > 0 && <span className="text-[10px] font-bold text-green-600">✓ {snap.won}</span>}
              </div>
              <div className="flex-1 min-w-0 px-4">
                {snap.lost > 0 && <span className="text-[10px] font-bold text-red-500">✕ {snap.lost}</span>}
              </div>
              <div className="flex-1 min-w-0 text-xs font-bold px-4" style={{ color: change > 0 ? "#16a34a" : change < 0 ? "#dc2626" : "var(--muted-foreground)" }}>
                {i > 0 ? `${change > 0 ? "+" : ""}${fmtEuro(change)}` : "—"}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── VIEW: Contact Gaps ──────────────────────────────────────────────────────

function ContactGapsView(): React.ReactElement {
  const totals = CONTACT_GAPS.reduce(
    (acc, g) => ({
      accounts: acc.accounts + g.accounts,
      noContact: acc.noContact + g.noContact,
      noCSuite: acc.noCSuite + g.noCSuite,
      neverEmailed: acc.neverEmailed + g.neverEmailed,
    }),
    { accounts: 0, noContact: 0, noCSuite: 0, neverEmailed: 0 },
  );

  return (
    <>
      <div className={DS.kpi.grid4 + " mb-5"}>
        <KpiCard label="Total Accounts" value={totals.accounts} sub="Across active mandates" />
        <KpiCard label="Missing Contacts" value={totals.noContact} sub={`${Math.round((totals.noContact / totals.accounts) * 100)}% of accounts`} warn />
        <KpiCard label="No C-Suite" value={totals.noCSuite} sub="Accounts lacking decision-maker" warn />
        <KpiCard label="Never Emailed" value={totals.neverEmailed} sub="Accounts with zero outreach" warn />
      </div>

      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader source="d365">Coverage Funnel by Mandate</SectionHeader>
        {CONTACT_GAPS.map((g) => {
          const pctContacts = Math.round((g.withContacts / g.accounts) * 100);
          const pctCSuite = Math.round((g.withCSuite / g.accounts) * 100);
          const pctContacted = Math.round((g.contacted / g.accounts) * 100);
          return (
            <div key={g.mandate} className="mb-4 pb-4 border-b border-border last:border-b-0 last:mb-0 last:pb-0">
              <div className="text-sm font-bold text-foreground mb-2.5">{g.mandate}</div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Has a contact", pct: pctContacts, num: g.withContacts, den: g.accounts, good: 80, mid: 60 },
                  { label: "Has C-suite contact", pct: pctCSuite, num: g.withCSuite, den: g.accounts, good: 50, mid: 30 },
                  { label: "Actually contacted", pct: pctContacted, num: g.contacted, den: g.accounts, good: 50, mid: 30 },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-[10px] text-muted-foreground">{m.label}</span>
                      <span className="text-[10px] font-bold" style={{ color: colorForRate(m.pct, m.good, m.mid) }}>{m.pct}%</span>
                    </div>
                    <ProgressBar value={m.num} max={m.den} color={colorForRate(m.pct, m.good, m.mid)} h={8} />
                    <div className="text-[9px] text-muted-foreground mt-1">{m.num} / {m.den} accounts</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-2.5 rounded-md" style={{ background: "#fffbeb", border: "1px solid #fde68a" }}>
        <span className="text-[11px]" style={{ color: "#92400e" }}>
          <strong>Enrichment opportunity:</strong> {totals.noContact} accounts have zero contacts in D365. Cred can enrich these with decision-maker details at 5 credits per person. Estimated cost: {totals.noContact * 5} credits for full coverage.
        </span>
      </div>
    </>
  );
}

// ─── VIEW: Mandate ROI ───────────────────────────────────────────────────────

function MandateROIView(): React.ReactElement {
  const totalCost = MANDATE_ROI.reduce((s, r) => s + r.totalCost, 0);
  const totalQualified = MANDATE_ROI.reduce((s, r) => s + r.qualified, 0);
  const totalMeetings = MANDATE_ROI.reduce((s, r) => s + r.meetings, 0);

  return (
    <>
      <div className={DS.kpi.grid4 + " mb-5"}>
        <KpiCard label="Total Cred Spend" value={`€${(totalCost / 1000).toFixed(1)}K`} sub="Credits used across all mandates" />
        <KpiCard label="Avg Cost per Qualified Lead" value={`€${Math.round(totalCost / totalQualified)}`} />
        <KpiCard label="Avg Cost per Meeting" value={`€${Math.round(totalCost / totalMeetings)}`} />
        <KpiCard label="Pipeline per € Spent" value={`${Math.round(17_000_000 / totalCost)}x`} sub="€17M pipeline / €6.3K total spend" />
      </div>

      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader source="both">Cost Efficiency by Mandate</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Mandate", "Cred Cost", "Leads", "Qualified", "Meetings", "€/Lead", "€/Qualified", "€/Meeting"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {MANDATE_ROI.map((r) => (
          <div key={r.mandate} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0`}>
            <div className="flex-1 min-w-0 px-4">
              <div className="text-xs font-semibold text-foreground">{r.mandate}</div>
              {r.creditsSpent > 0 && <div className="text-[9px]" style={{ color: "#e65100" }}>Includes scorecard (5,000 credits)</div>}
            </div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>€{r.totalCost.toLocaleString()}</div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.leads}</div>
            <div className="flex-1 min-w-0 text-sm font-bold text-foreground px-4">{r.qualified}</div>
            <div className="flex-1 min-w-0 text-sm font-bold px-4" style={{ color: "var(--primary)" }}>{r.meetings}</div>
            <div className="flex-1 min-w-0 text-[11px] text-muted-foreground px-4">€{r.costPerLead.toFixed(2)}</div>
            <div className="flex-1 min-w-0 text-[11px] font-semibold text-foreground px-4">€{r.costPerQualified.toFixed(2)}</div>
            <div
              className="flex-1 min-w-0 text-[11px] font-bold px-4"
              style={{ color: colorForRate(100 - r.costPerMeeting, 50, 0) }}
            >
              €{r.costPerMeeting.toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {/* Scorecard ROI callout */}
      <div className="grid grid-cols-2 gap-4">
        <div className={`${DS.card} px-5 py-4`} style={{ borderColor: "#bbf7d0" }}>
          <div className="text-xs font-bold mb-2" style={{ color: "#16a34a" }}>Scorecard Impact — IBU Biathlon</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            Scorecard cost: <strong className="text-foreground">5,000 credits (€5,000)</strong><br />
            Leads scored: <strong className="text-foreground">250</strong> · Applicable: <strong className="text-foreground">170 (68%)</strong><br />
            Reply rate on scorecard leads: <strong className="text-foreground">27.9%</strong> vs standard: <strong className="text-foreground">13.8%</strong><br />
            Meetings from scorecard leads: <strong className="text-foreground">34</strong> at <strong className="text-foreground">€159/meeting</strong><br />
            Pipeline generated: <strong className="text-foreground">€3.4M</strong> from €5K investment = <strong className="text-foreground">680x return</strong>
          </div>
        </div>
        <div className={`${DS.card} px-5 py-4`}>
          <div className="text-xs font-bold text-foreground mb-2">Without Scorecard — Köln Comparison</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            Standard list cost: <strong className="text-foreground">€380</strong> (exports + enrichment only)<br />
            Leads: <strong className="text-foreground">80</strong> · Qualified: <strong className="text-foreground">22</strong><br />
            Reply rate: <strong className="text-foreground">12.4%</strong><br />
            Meetings: <strong className="text-foreground">6</strong> at <strong className="text-foreground">€63/meeting</strong> (cheaper per meeting but...)<br />
            Pipeline generated: <strong className="text-foreground">€4.5M</strong> — but <strong className="text-foreground">0 deals past proposal stage</strong><br />
            <span style={{ color: "#dc2626" }}>Lower cost, but significantly lower pipeline progression</span>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main dashboard ──────────────────────────────────────────────────────────

const SportsMarketingAgencyDashboard: React.FC = () => {
  const [period, setPeriod] = useState<IcPeriod>("D");
  const [activeView, setActiveView] = useState("Mandates & Rights");
  const [subscribeConfig, setSubscribeConfig] = useState<SubscribeConfig | null>(null);

  const metrics = period === "D" ? HERO_METRICS_D : HERO_METRICS_W;

  const urgentCount = MANDATES.filter(
    (m) => daysUntilDeadline(m.deadline) < 30 && m.rights.some((r) => r.status !== "closed"),
  ).length;

  return (
    <div className="font-sans">
      <IcReportHeader
        reportName="Sports Marketing Agency — Master View"
        period={period}
        onPeriodChange={setPeriod}
        subscribeConfig={subscribeConfig}
        onSubscribeChange={setSubscribeConfig}
      />

      <IcHeroSection metrics={metrics} />

      {/* Urgent banner */}
      {urgentCount > 0 && (
        <div
          className="flex items-center gap-3 mb-4 px-4 py-2.5 rounded"
          style={{
            background: "var(--color-error-subtle, #fef2f2)",
            borderLeft: "3px solid var(--color-error, #ef4444)",
          }}
        >
          <span style={{ color: "var(--color-error, #ef4444)", fontSize: 16 }}>⚠</span>
          <span className="text-xs text-muted-foreground">
            <strong style={{ color: "var(--color-error, #ef4444)" }}>{urgentCount}</strong>{" "}
            mandate{urgentCount > 1 ? "s" : ""} with deadlines under 30 days
          </span>
        </div>
      )}

      <IcFilterStrip filters={VIEW_TABS} active={activeView} onFilter={setActiveView} />

      {activeView === "Mandates & Rights" && <MandatesView />}
      {activeView === "Sales Team" && <TeamView />}
      {activeView === "Pipeline Flow" && <PipelineView />}
      {activeView === "Deal Velocity" && <VelocityView />}
      {activeView === "Rep Activity" && <RepActivityView />}
      {activeView === "Account Journey" && <AccountJourneyView />}
      {activeView === "Response Rates" && <ResponseRatesView />}
      {activeView === "Pipeline Movement" && <PipelineMovementView />}
      {activeView === "Contact Gaps" && <ContactGapsView />}
      {activeView === "Mandate ROI" && <MandateROIView />}
    </div>
  );
};

export default SportsMarketingAgencyDashboard;
