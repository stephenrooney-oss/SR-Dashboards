"use client";

import React, { useMemo, useState } from "react";

import { DS } from "@/components/shared/dashboard-tokens";
import type { IcPeriod } from "@/components/shared/ic-types";
import { IcFilterStrip } from "@/components/shared/IcFilterStrip";
import { IcHeroSection } from "@/components/shared/IcHeroSection";
import { IcReportHeader } from "@/components/shared/IcReportHeader";
import type { SubscribeConfig } from "@/components/shared/SubscribePopover";
import type { StageKey } from "./data/mock";
import {
  PROJECTS,
  SALES_TEAM,
  STAGE_CONFIG,
  HERO_METRICS_D,
  HERO_METRICS_W,
  parseValue,
  formatValue,
  daysUntilDeadline,
  daysSinceActivity,
  ACTIVITY_REPS,
  ACTIVITY_WEEKS,
  ACTIVITY_HEATMAP,
  ACTIVITY_TYPES,
  PROSPECT_STATUS,
  RESPONSE_RATES,
  RESPONSE_BY_INDUSTRY,
  PIPELINE_SNAPSHOTS,
  CONTACT_GAPS,
  LAST_ACTIVITY_RECORDS,
} from "./data/mock";

// ─── Filter tabs ─────────────────────────────────────────────────────────────

const VIEW_TABS = [
  "Project Overview",
  "Prospect Status",
  "Sales Team",
  "Rep Activity",
  "Response Rates",
  "Pipeline",
  "Last Activity",
  "Contact Gaps",
];

// ─── Shared micro-components ─────────────────────────────────────────────────

function HealthGauge({ score, size = 40 }: { score: number; size?: number }): React.ReactElement {
  const color = score >= 70 ? "#22c55e" : score >= 50 ? "#d97706" : "#ef4444";
  const circumference = 2 * Math.PI * 17;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--border)" strokeWidth="3" />
        <circle cx="20" cy="20" r="17" fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 20 20)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold" style={{ color }}>
        {score}
      </div>
    </div>
  );
}

function StagePill({ stage }: { stage: StageKey }): React.ReactElement {
  const cfg = STAGE_CONFIG[stage] ?? STAGE_CONFIG.prospect;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap"
      style={{ background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
    >
      {cfg.label}
    </span>
  );
}

function KpiCard({ label, value, sub, warn }: { label: string; value: string | number; sub?: string; warn?: boolean }): React.ReactElement {
  return (
    <div className={DS.kpi.cell}>
      <div className={DS.kpi.label}>{label}</div>
      <div className={DS.kpi.value}>{value}</div>
      {sub && <div className={`${warn ? "text-[11px] font-medium text-red-500" : DS.kpi.subtitle}`}>{warn ? "↓ " : ""}{sub}</div>}
    </div>
  );
}

function SectionHeader({ children, badge }: { children: React.ReactNode; badge?: string }): React.ReactElement {
  return (
    <div className="flex items-center justify-between mb-3.5">
      <span className="text-sm font-semibold text-foreground">{children}</span>
      {badge && (
        <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground tracking-wide uppercase">{badge}</span>
      )}
    </div>
  );
}

function Bar({ value, max, color = "#3b82f6", h = 6 }: { value: number; max: number; color?: string; h?: number }): React.ReactElement {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="rounded-full overflow-hidden w-full" style={{ height: h, background: "var(--muted)" }}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function colorForRate(rate: number, high: number, low: number): string {
  if (rate >= high) return "#22c55e";
  if (rate >= low) return "#d97706";
  return "#ef4444";
}

function pct(v: number): string {
  return `${v.toFixed(1)}%`;
}

// ─── VIEW 1: Project Overview ────────────────────────────────────────────────

function ProjectOverviewView(): React.ReactElement {
  const [expanded, setExpanded] = useState<number | null>(null);
  const allRights = PROJECTS.flatMap((p) => p.rights);
  const totalPipeline = allRights.reduce((s, r) => s + parseValue(r.value), 0);
  const totalProspects = PROJECTS.reduce((s, p) => s + p.totalProspects, 0);
  const totalMeetings = PROJECTS.reduce((s, p) => s + p.meetingsBooked, 0);

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Active Projects" value={PROJECTS.length} sub={`${allRights.length} open rights`} />
        <KpiCard label="Total Prospects" value={totalProspects} sub={`${PROJECTS.reduce((s, p) => s + p.contacted, 0)} contacted`} />
        <KpiCard label="Total Pipeline" value={formatValue(totalPipeline)} sub={`${allRights.filter((r) => r.status === "negotiation" || r.status === "proposal").length} in late stage`} />
        <KpiCard label="Meetings Booked" value={totalMeetings} sub="across all projects" />
      </div>

      <div className="space-y-3 mt-5">
        {PROJECTS.map((p) => {
          const dtd = daysUntilDeadline(p.deadline);
          const totalVal = p.rights.reduce((s, r) => s + parseValue(r.value), 0);
          const isExpanded = expanded === p.id;
          return (
            <div key={p.id} className={`${DS.card} overflow-hidden`} style={dtd < 30 ? { borderColor: "var(--color-error, #ef4444)" } : undefined}>
              <button
                type="button"
                onClick={() => setExpanded(isExpanded ? null : p.id)}
                className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-muted/30 transition-colors cursor-pointer"
              >
                <HealthGauge score={p.healthScore} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-foreground">{p.property}</div>
                  <div className="text-[11px] text-muted-foreground">{p.type} · {p.scope} · {p.season}</div>
                </div>
                <div className="text-center">
                  <div className="text-base font-bold">{p.rights.length}</div>
                  <div className="text-[9px] text-muted-foreground">open rights</div>
                </div>
                <div className="text-center">
                  <div className="text-base font-bold" style={{ color: "var(--primary)" }}>{formatValue(totalVal)}</div>
                  <div className="text-[9px] text-muted-foreground">pipeline</div>
                </div>
                <div className="text-center">
                  <div className="text-base font-bold">{p.activeConversations}</div>
                  <div className="text-[9px] text-muted-foreground">active convos</div>
                </div>
                <div className="text-center">
                  <span className={`text-xs font-bold ${dtd < 30 ? "text-red-500" : dtd < 60 ? "text-amber-500" : "text-muted-foreground"}`}>{dtd}d</span>
                  <div className="text-[9px] text-muted-foreground">deadline</div>
                </div>
                <span className={`text-muted-foreground text-sm transition-transform ${isExpanded ? "rotate-180" : ""}`}>▾</span>
              </button>
              {isExpanded && (
                <div className="px-5 pb-4 border-t border-border animate-in fade-in duration-200">
                  <div className="pt-3 space-y-2">
                    {p.rights.map((r, ri) => (
                      <div key={ri} className="flex items-center gap-3 py-2 border-b border-border last:border-b-0">
                        <div className="flex-[2] min-w-0 text-xs font-semibold text-foreground">{r.name}</div>
                        <StagePill stage={r.status} />
                        <div className="w-20 text-sm font-bold" style={{ color: "var(--primary)" }}>{r.value}</div>
                        <div className="w-24 text-xs text-muted-foreground">{r.assignee}</div>
                        <div className="w-16 text-xs text-muted-foreground">{r.industry}</div>
                        <div className={`w-16 text-xs ${r.daysInStage > 25 ? "text-red-500 font-bold" : "text-muted-foreground"}`}>{r.daysInStage}d</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-12 mt-4">
                    {[
                      { l: "Prospects", v: p.totalProspects },
                      { l: "Contacted", v: p.contacted },
                      { l: "Active", v: p.activeConversations },
                      { l: "Meetings", v: p.meetingsBooked },
                      { l: "Proposals", v: p.proposals },
                      { l: "Won", v: p.closedWon },
                      { l: "Declined", v: p.declined },
                    ].map((f) => (
                      <div key={f.l} className="text-center">
                        <div className="text-sm font-bold">{f.v}</div>
                        <div className="text-[9px] text-muted-foreground">{f.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── VIEW 2: Prospect Status (core Excel ask) ───────────────────────────────

function ProspectStatusView(): React.ReactElement {
  const totals = PROSPECT_STATUS.reduce(
    (acc, p) => ({
      total: acc.total + p.total,
      contacted: acc.contacted + p.contacted,
      active: acc.active + p.activeConversation,
      declined: acc.declined + p.declined,
    }),
    { total: 0, contacted: 0, active: 0, declined: 0 },
  );

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Total Prospects" value={totals.total} sub="Across all projects" />
        <KpiCard label="Contacted" value={totals.contacted} sub={`${Math.round((totals.contacted / totals.total) * 100)}% outreach rate`} />
        <KpiCard label="Active Conversations" value={totals.active} sub="Responded & engaged" />
        <KpiCard label="Total Declines" value={totals.declined} sub={`${Math.round((totals.declined / totals.contacted) * 100)}% of contacted`} warn />
      </div>

      {PROSPECT_STATUS.map((ps) => {
        const stages = [
          { label: "Total Prospects", value: ps.total, color: "#64748b" },
          { label: "Contacted", value: ps.contacted, color: "#3b82f6" },
          { label: "Replied", value: ps.replied, color: "#8b5cf6" },
          { label: "Active Conversation", value: ps.activeConversation, color: "#0ea5e9" },
          { label: "Meeting Booked", value: ps.meetingBooked, color: "#22c55e" },
        ];
        return (
          <div key={ps.project} className={`${DS.card} px-5 py-4 mt-4`}>
            <SectionHeader badge="Salesforce">{ps.project} — Prospect Funnel</SectionHeader>

            {/* Visual funnel */}
            <div className="flex items-end gap-1.5 mb-5" style={{ height: 140 }}>
              {stages.map((s, i) => {
                const h = (s.value / ps.total) * 120;
                const convRate = i > 0 ? ((s.value / stages[i - 1].value) * 100).toFixed(0) : null;
                return (
                  <div key={s.label} className="flex-1 flex flex-col items-center gap-1">
                    {convRate && (
                      <span className="text-[9px] font-semibold text-muted-foreground">{convRate}%</span>
                    )}
                    <div
                      className="w-full rounded-t-md transition-all duration-700 relative"
                      style={{ height: Math.max(h, 8), background: `${s.color}cc` }}
                    >
                      <div className="absolute inset-x-0 top-2 text-center text-[11px] font-bold text-white drop-shadow-sm">
                        {s.value}
                      </div>
                    </div>
                    <span className="text-[9px] text-muted-foreground text-center leading-tight">{s.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Decline reasons */}
            <div className="border-t border-border pt-3 mt-2">
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Decline Reasons ({ps.declined} total)
              </div>
              <div className="space-y-1.5">
                {ps.declineReasons.map((d) => (
                  <div key={d.reason} className="flex items-center gap-3">
                    <span className="text-xs text-foreground w-52 flex-shrink-0">{d.reason}</span>
                    <Bar value={d.count} max={ps.declineReasons[0].count} color="#94a3b8" h={8} />
                    <span className="text-xs font-bold w-8 text-right">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      <div className="mt-4 px-4 py-3 rounded-lg" style={{ background: "var(--color-error-subtle, #fef2f2)", borderLeft: "3px solid var(--color-error, #ef4444)" }}>
        <span className="text-xs text-muted-foreground">
          <strong className="text-foreground">Insight:</strong> Budget constraints account for 36% of all declines.
          &quot;Timing — revisit next cycle&quot; prospects ({PROSPECT_STATUS.reduce((s, p) => s + (p.declineReasons.find((r) => r.reason.includes("Timing"))?.count ?? 0), 0)}) should be re-queued for the next outreach wave.
        </span>
      </div>
    </>
  );
}

// ─── VIEW 3: Sales Team ──────────────────────────────────────────────────────

function TeamView(): React.ReactElement {
  return (
    <div className="space-y-3">
      {SALES_TEAM.map((rep) => (
        <div key={rep.name} className={`${DS.card} px-5 py-4`}>
          <div className="grid gap-4" style={{ gridTemplateColumns: "2fr repeat(6, 1fr)", alignItems: "center" }}>
            <div>
              <div className="text-sm font-bold text-foreground">{rep.name}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{rep.role}</div>
            </div>
            <div><div className={DS.kpi.label}>Active Rights</div><div className="text-lg font-bold">{rep.activeRights}</div></div>
            <div><div className={DS.kpi.label}>Pipeline</div><div className="text-lg font-bold" style={{ color: "var(--primary)" }}>{rep.pipeline}</div></div>
            <div><div className={DS.kpi.label}>Meetings</div><div className="text-lg font-bold">{rep.meetings}</div><div className="text-[9px] text-muted-foreground">this quarter</div></div>
            <div><div className={DS.kpi.label}>Proposals</div><div className="text-lg font-bold">{rep.proposals}</div></div>
            <div><div className={DS.kpi.label}>Win Rate</div><div className={`text-lg font-bold ${rep.winRate !== "—" && parseInt(rep.winRate) >= 30 ? "text-green-500" : "text-muted-foreground"}`}>{rep.winRate}</div></div>
            <div>
              <div className={DS.kpi.label}>Activity</div>
              <Bar value={rep.activity} max={100} color={rep.activity >= 80 ? "#22c55e" : rep.activity >= 60 ? "#f59e0b" : "#ef4444"} h={8} />
              <div className="text-[9px] text-muted-foreground mt-1">{rep.activity}%</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── VIEW 4: Rep Activity ────────────────────────────────────────────────────

function RepActivityView(): React.ReactElement {
  const maxVal = Math.max(...ACTIVITY_HEATMAP.flat());

  return (
    <>
      <div className={`${DS.card} px-5 py-4 mb-4`}>
        <SectionHeader badge="Salesforce">Weekly Activity by Rep</SectionHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={`${DS.table.headerCell} text-left`}>Rep</th>
                {ACTIVITY_WEEKS.map((w) => (
                  <th key={w} className="px-1.5 py-2.5 text-center text-[9px] font-semibold text-muted-foreground uppercase">{w}</th>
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
                    <td className="px-4 py-2.5 text-xs font-semibold text-foreground">{rep}</td>
                    {row.map((val, wi) => {
                      const intensity = val / maxVal;
                      const bg = intensity > 0.8 ? "rgba(34,197,94,0.15)" : intensity > 0.5 ? "rgba(34,197,94,0.07)" : intensity > 0.3 ? "rgba(245,158,11,0.1)" : "rgba(239,68,68,0.08)";
                      const color = intensity > 0.8 ? "#22c55e" : intensity > 0.5 ? "#22c55e" : intensity > 0.3 ? "#d97706" : "#ef4444";
                      return (
                        <td key={wi} className="px-1 py-1.5 text-center">
                          <span
                            className="inline-flex items-center justify-center w-8 h-7 rounded text-[10px] font-semibold"
                            style={{ background: bg, color }}
                          >{val}</span>
                        </td>
                      );
                    })}
                    <td className="px-4 py-2.5 text-right">
                      <span className="text-sm font-bold">{total}</span>
                      <span className={`text-[10px] ml-1.5 ${trend > 0 ? "text-green-500" : trend < -3 ? "text-red-500" : "text-muted-foreground"}`}>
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

      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader badge="Salesforce">Activity Breakdown by Type</SectionHeader>
        {ACTIVITY_TYPES.map((a) => (
          <div key={a.rep} className={`flex items-center gap-3 py-2.5 ${DS.table.row} last:border-b-0`}>
            <span className="w-28 text-xs font-semibold text-foreground flex-shrink-0">{a.rep}</span>
            <div className="flex-1 flex h-5 rounded overflow-hidden">
              {[
                { v: a.emails, t: a.total, c: "rgba(59,130,246,0.6)", tc: "#93c5fd" },
                { v: a.meetings, t: a.total, c: "rgba(139,92,246,0.6)", tc: "#c4b5fd" },
                { v: a.calls, t: a.total, c: "rgba(34,197,94,0.6)", tc: "#86efac" },
                { v: a.notes, t: a.total, c: "rgba(245,158,11,0.6)", tc: "#fde68a" },
              ].map(({ v, t, c, tc }, i) => (
                <div key={i} className="flex items-center justify-center text-[8px] font-bold" style={{ width: `${(v / t) * 100}%`, background: c, color: tc }}>
                  {v}
                </div>
              ))}
            </div>
            <span className="w-10 text-sm font-bold text-right">{a.total}</span>
          </div>
        ))}
        <div className="flex gap-4 mt-3">
          {[
            { l: "Emails", c: "rgba(59,130,246,0.6)" },
            { l: "Meetings", c: "rgba(139,92,246,0.6)" },
            { l: "Calls", c: "rgba(34,197,94,0.6)" },
            { l: "Notes", c: "rgba(245,158,11,0.6)" },
          ].map((x) => (
            <div key={x.l} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="w-2 h-2 rounded-sm" style={{ background: x.c }} />{x.l}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── VIEW 5: Response Rates ──────────────────────────────────────────────────

function ResponseRatesView(): React.ReactElement {
  const totalSent = RESPONSE_RATES.reduce((s, r) => s + r.emailsSent, 0);
  const avgReply = RESPONSE_RATES.reduce((s, r) => s + r.replyRate, 0) / RESPONSE_RATES.length;

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Total Emails Sent" value={totalSent.toLocaleString()} sub="Across all projects" />
        <KpiCard label="Avg Reply Rate" value={pct(avgReply)} sub="Industry benchmark: 15-20%" />
        <KpiCard label="Scorecard-Backed Rate" value="25.8%" sub="vs Standard: 17.2%" />
        <KpiCard label="Reply → Meeting" value="36.5%" sub="of replies convert to meetings" />
      </div>

      <div className={`${DS.card} px-5 py-4 mt-5 mb-4`}>
        <SectionHeader badge="Salesforce">Response Rates by Project</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Project", "Method", "Emails", "Replies", "Reply Rate", "Meetings", "Meeting Rate"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {RESPONSE_RATES.map((r) => (
          <div key={r.project} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0`}>
            <div className="flex-1 min-w-0 px-4 text-xs font-semibold text-foreground">{r.project}</div>
            <div className="flex-1 min-w-0 px-4">
              <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${r.method === "Scorecard-backed" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-muted text-muted-foreground"}`}>
                {r.method}
              </span>
            </div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.emailsSent}</div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.replies}</div>
            <div className="flex-1 min-w-0 px-4 flex items-center gap-2">
              <div className="flex-1"><Bar value={r.replyRate} max={40} color={colorForRate(r.replyRate, 25, 15)} h={8} /></div>
              <span className="text-[11px] font-bold w-10 text-right" style={{ color: colorForRate(r.replyRate, 25, 15) }}>{pct(r.replyRate)}</span>
            </div>
            <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{r.meetingsBooked}</div>
            <div className="flex-1 min-w-0 px-4 text-sm" style={{ color: "var(--primary)" }}>{pct(r.meetingRate)}</div>
          </div>
        ))}
      </div>

      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader badge="Salesforce + CRED">Reply Rate by Industry</SectionHeader>
        {[...RESPONSE_BY_INDUSTRY].sort((a, b) => b.rate - a.rate).map((ind) => (
          <div key={ind.industry} className={`flex items-center gap-3 py-2 ${DS.table.row} last:border-b-0`}>
            <span className="w-44 text-xs font-medium text-foreground flex-shrink-0">{ind.industry}</span>
            <div className="flex-1"><Bar value={ind.rate} max={45} color={colorForRate(ind.rate, 30, 18)} h={10} /></div>
            <span className="w-12 text-xs font-bold text-right" style={{ color: colorForRate(ind.rate, 30, 18) }}>{pct(ind.rate)}</span>
            <span className="w-16 text-[10px] text-muted-foreground text-right">{ind.sent} sent</span>
          </div>
        ))}
        <div className="mt-3 px-3 py-2.5 rounded-lg" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
          <span className="text-[11px] text-amber-700">
            <strong>Insight:</strong> Crypto/Web3 and Luxury sectors show 35%+ reply rates — significantly above baseline. Automotive and Financial Services underperform at ~16%.
          </span>
        </div>
      </div>
    </>
  );
}

// ─── VIEW 6: Pipeline ────────────────────────────────────────────────────────

function PipelineView(): React.ReactElement {
  const first = PIPELINE_SNAPSHOTS[0];
  const last = PIPELINE_SNAPSHOTS[PIPELINE_SNAPSHOTS.length - 1];
  const maxVal = Math.max(...PIPELINE_SNAPSHOTS.map((s) => s.total));
  const totalWon = PIPELINE_SNAPSHOTS.reduce((s, p) => s + p.won, 0);
  const totalLost = PIPELINE_SNAPSHOTS.reduce((s, p) => s + p.lost, 0);

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Pipeline Start (W1 Feb)" value={formatValue(first.total)} />
        <KpiCard label="Pipeline Now" value={formatValue(last.total)} sub={`+${formatValue(last.total - first.total)} growth`} />
        <KpiCard label="Deals Won" value={totalWon} sub="this quarter" />
        <KpiCard label="Deals Lost" value={totalLost} sub="pipeline attrition" warn={totalLost > 0} />
      </div>

      <div className={`${DS.card} px-5 py-4 mt-5 mb-4`}>
        <SectionHeader badge="Salesforce">Pipeline Value — Weekly Snapshots</SectionHeader>
        <div className="flex items-end gap-1.5" style={{ height: 200, paddingTop: 20 }}>
          {PIPELINE_SNAPSHOTS.map((snap, i) => {
            const h = (snap.total / maxVal) * 160;
            const prev = i > 0 ? PIPELINE_SNAPSHOTS[i - 1].total : snap.total;
            const change = snap.total - prev;
            const bg = snap.lost > 0
              ? "linear-gradient(to top, rgba(239,68,68,0.3), rgba(59,130,246,0.35))"
              : snap.won > 0
                ? "linear-gradient(to top, rgba(34,197,94,0.35), rgba(59,130,246,0.35))"
                : "rgba(59,130,246,0.3)";
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                {change !== 0 && i > 0 && (
                  <span className={`text-[8px] font-bold ${change > 0 ? "text-green-500" : "text-red-500"}`}>
                    {change > 0 ? "+" : ""}{formatValue(change)}
                  </span>
                )}
                <div className="w-full rounded-t-md relative transition-all duration-500" style={{ height: h, background: bg }}>
                  <div className="absolute inset-x-0 top-1.5 text-center text-[9px] font-bold" style={{ color: "var(--primary)" }}>
                    {formatValue(snap.total)}
                  </div>
                </div>
                <span className="text-[9px] text-muted-foreground">{snap.week}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader badge="Salesforce">Weekly Movement Log</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Week", "Pipeline", "Deals", "New", "Won", "Lost", "Net Change"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {PIPELINE_SNAPSHOTS.map((snap, i) => {
          const prev = i > 0 ? PIPELINE_SNAPSHOTS[i - 1].total : snap.total;
          const change = snap.total - prev;
          return (
            <div key={i} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0`}>
              <div className="flex-1 min-w-0 px-4 text-xs font-semibold">{snap.week}</div>
              <div className="flex-1 min-w-0 px-4 text-sm font-bold">{formatValue(snap.total)}</div>
              <div className={`flex-1 min-w-0 ${DS.table.cell} px-4`}>{snap.deals}</div>
              <div className="flex-1 min-w-0 px-4">{snap.newDeals > 0 && <span className="text-[10px] font-bold text-green-500">+{snap.newDeals}</span>}</div>
              <div className="flex-1 min-w-0 px-4">{snap.won > 0 && <span className="text-[10px] font-bold text-green-500">✓ {snap.won}</span>}</div>
              <div className="flex-1 min-w-0 px-4">{snap.lost > 0 && <span className="text-[10px] font-bold text-red-500">✕ {snap.lost}</span>}</div>
              <div className={`flex-1 min-w-0 px-4 text-sm font-bold ${change > 0 ? "text-green-500" : change < 0 ? "text-red-500" : "text-muted-foreground"}`}>
                {i > 0 ? `${change > 0 ? "+" : ""}${formatValue(change)}` : "—"}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── VIEW 7: Last Activity ───────────────────────────────────────────────────

function LastActivityView(): React.ReactElement {
  const [period, setPeriod] = useState<"7d" | "30d" | "all">("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    let records = [...LAST_ACTIVITY_RECORDS];
    if (projectFilter !== "all") records = records.filter((r) => r.project === projectFilter);
    if (period !== "all") {
      const cutoff = period === "7d" ? 7 : 30;
      records = records.filter((r) => daysSinceActivity(r.lastActivityDate) <= cutoff);
    }
    return records.sort((a, b) => new Date(b.lastActivityDate).getTime() - new Date(a.lastActivityDate).getTime());
  }, [period, projectFilter]);

  const staleCount = LAST_ACTIVITY_RECORDS.filter((r) => daysSinceActivity(r.lastActivityDate) > 14).length;

  const typeLabels: Record<string, { emoji: string; color: string }> = {
    email: { emoji: "✉", color: "#3b82f6" },
    meeting: { emoji: "●", color: "#8b5cf6" },
    call: { emoji: "✆", color: "#22c55e" },
    note: { emoji: "✎", color: "#f59e0b" },
  };

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Total Tracked Accounts" value={LAST_ACTIVITY_RECORDS.length} sub="With activity data" />
        <KpiCard label="Active Last 7 Days" value={LAST_ACTIVITY_RECORDS.filter((r) => daysSinceActivity(r.lastActivityDate) <= 7).length} sub="recently touched" />
        <KpiCard label="Active Last 30 Days" value={LAST_ACTIVITY_RECORDS.filter((r) => daysSinceActivity(r.lastActivityDate) <= 30).length} />
        <KpiCard label="Stale (14d+)" value={staleCount} sub="need follow-up" warn={staleCount > 3} />
      </div>

      <div className="flex items-center gap-2 mt-5 mb-4">
        {(["all", "7d", "30d"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              period === p
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-card text-muted-foreground border-border hover:border-gray-300"
            }`}
          >
            {p === "all" ? "All Time" : p === "7d" ? "Last 7 Days" : "Last 30 Days"}
          </button>
        ))}
        <div className="w-px h-5 bg-border mx-1" />
        {["all", "PSG", "Tottenham"].map((pj) => (
          <button
            key={pj}
            type="button"
            onClick={() => setProjectFilter(pj)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              projectFilter === pj
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-card text-muted-foreground border-border hover:border-gray-300"
            }`}
          >
            {pj === "all" ? "All Projects" : pj}
          </button>
        ))}
      </div>

      <div className={`${DS.card} px-5 py-4`}>
        <SectionHeader>Accounts by Last Touch Date</SectionHeader>
        <div className={`flex items-center py-2 ${DS.table.row}`}>
          {["Company", "Project", "Assignee", "Last Activity", "Type", "Stage", "Value", "Industry"].map((h) => (
            <div key={h} className={`flex-1 min-w-0 ${DS.table.header}`}>{h}</div>
          ))}
        </div>
        {filtered.map((r, i) => {
          const daysSince = daysSinceActivity(r.lastActivityDate);
          const stale = daysSince > 14;
          return (
            <div key={i} className={`flex items-center py-2.5 ${DS.table.row} last:border-b-0 ${stale ? "bg-red-50/30" : ""}`}>
              <div className="flex-1 min-w-0 px-4">
                <div className="text-xs font-semibold text-foreground">{r.company}</div>
              </div>
              <div className="flex-1 min-w-0 px-4 text-xs text-muted-foreground">{r.project}</div>
              <div className="flex-1 min-w-0 px-4 text-xs text-muted-foreground">{r.assignee}</div>
              <div className="flex-1 min-w-0 px-4">
                <span className={`text-xs font-semibold ${stale ? "text-red-500" : "text-foreground"}`}>
                  {daysSince}d ago
                </span>
                <div className="text-[9px] text-muted-foreground">
                  {new Date(r.lastActivityDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </div>
              </div>
              <div className="flex-1 min-w-0 px-4">
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                  <span style={{ color: typeLabels[r.lastActivityType]?.color }}>{typeLabels[r.lastActivityType]?.emoji ?? "—"}</span>
                  {r.lastActivityType}
                </span>
              </div>
              <div className="flex-1 min-w-0 px-4"><StagePill stage={r.stage} /></div>
              <div className="flex-1 min-w-0 px-4 text-xs font-bold" style={{ color: "var(--primary)" }}>{r.value}</div>
              <div className="flex-1 min-w-0 px-4 text-[10px] text-muted-foreground">{r.industry}</div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="py-8 text-center text-sm text-muted-foreground">No records match current filters</div>
        )}
      </div>
    </>
  );
}

// ─── VIEW 8: Contact Gaps ────────────────────────────────────────────────────

function ContactGapsView(): React.ReactElement {
  const totalAccounts = CONTACT_GAPS.reduce((s, g) => s + g.accounts, 0);
  const totalNoContact = CONTACT_GAPS.reduce((s, g) => s + g.noContact, 0);
  const totalNoCSuite = CONTACT_GAPS.reduce((s, g) => s + g.noCSuite, 0);
  const totalNeverEmailed = CONTACT_GAPS.reduce((s, g) => s + g.neverEmailed, 0);

  return (
    <>
      <div className={DS.kpi.grid4}>
        <KpiCard label="Total Accounts" value={totalAccounts} sub="Across active projects" />
        <KpiCard label="Missing Contacts" value={totalNoContact} sub={`${Math.round((totalNoContact / totalAccounts) * 100)}% of accounts`} warn />
        <KpiCard label="No C-Suite" value={totalNoCSuite} sub="Lacking decision-maker" warn />
        <KpiCard label="Never Emailed" value={totalNeverEmailed} sub="Zero outreach" warn />
      </div>

      <div className={`${DS.card} px-5 py-4 mt-5 mb-4`}>
        <SectionHeader badge="Salesforce">Coverage Funnel by Project</SectionHeader>
        {CONTACT_GAPS.map((g) => {
          const metrics = [
            { label: "Has any contact", pctVal: Math.round((g.withContacts / g.accounts) * 100), num: g.withContacts, denom: g.accounts, threshold: [80, 50] },
            { label: "Has C-suite contact", pctVal: Math.round((g.withCSuite / g.accounts) * 100), num: g.withCSuite, denom: g.accounts, threshold: [50, 30] },
            { label: "Actually contacted", pctVal: Math.round((g.contacted / g.accounts) * 100), num: g.contacted, denom: g.accounts, threshold: [50, 30] },
          ];
          return (
            <div key={g.project} className={`mb-5 pb-5 ${DS.table.row} last:border-b-0 last:mb-0 last:pb-0`}>
              <div className="text-sm font-bold text-foreground mb-3">{g.project}</div>
              <div className="grid grid-cols-3 gap-4">
                {metrics.map((m) => {
                  const color = m.pctVal >= m.threshold[0] ? "#22c55e" : m.pctVal >= m.threshold[1] ? "#d97706" : "#ef4444";
                  return (
                    <div key={m.label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-[10px] text-muted-foreground">{m.label}</span>
                        <span className="text-[10px] font-bold" style={{ color }}>{m.pctVal}%</span>
                      </div>
                      <Bar value={m.num} max={m.denom} color={color} h={8} />
                      <div className="text-[9px] text-muted-foreground mt-1">{m.num} / {m.denom} accounts</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-3 rounded-lg" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
        <span className="text-[11px] text-amber-700">
          <strong>Enrichment opportunity:</strong> {totalNoContact} accounts have zero contacts in Salesforce. CRED can enrich these with decision-maker details. Estimated {totalNoContact * 5} credits for full coverage.
        </span>
      </div>
    </>
  );
}

// ─── Main dashboard ──────────────────────────────────────────────────────────

const ExcelSportsDashboard: React.FC = () => {
  const [period, setPeriod] = useState<IcPeriod>("D");
  const [activeView, setActiveView] = useState("Project Overview");
  const [subscribeConfig, setSubscribeConfig] = useState<SubscribeConfig | null>(null);

  const metrics = period === "D" ? HERO_METRICS_D : HERO_METRICS_W;

  return (
    <div className="font-sans">
      <IcReportHeader
        reportName="Excel Sports Management — International Sales"
        period={period}
        onPeriodChange={setPeriod}
        subscribeConfig={subscribeConfig}
        onSubscribeChange={setSubscribeConfig}
      />

      <IcHeroSection metrics={metrics} />

      <IcFilterStrip filters={VIEW_TABS} active={activeView} onFilter={setActiveView} />

      {activeView === "Project Overview" && <ProjectOverviewView />}
      {activeView === "Prospect Status" && <ProspectStatusView />}
      {activeView === "Sales Team" && <TeamView />}
      {activeView === "Rep Activity" && <RepActivityView />}
      {activeView === "Response Rates" && <ResponseRatesView />}
      {activeView === "Pipeline" && <PipelineView />}
      {activeView === "Last Activity" && <LastActivityView />}
      {activeView === "Contact Gaps" && <ContactGapsView />}
    </div>
  );
};

export default ExcelSportsDashboard;
