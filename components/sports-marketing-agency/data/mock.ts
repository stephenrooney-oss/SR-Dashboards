import type { IcHeroMetric } from "@/components/shared/ic-types";

// ─── Stage pipeline ──────────────────────────────────────────────────────────

export type StageKey =
  | "targeting"
  | "qualified"
  | "first_meeting"
  | "proposal"
  | "negotiation"
  | "closed";

export interface StageConfig {
  label: string;
  color: string;
  order: number;
}

export const STAGE_CONFIG: Record<StageKey, StageConfig> = {
  targeting: { label: "Targeting", color: "#64748b", order: 0 },
  qualified: { label: "Qualified", color: "#3b82f6", order: 1 },
  first_meeting: { label: "First Meeting", color: "#8b5cf6", order: 2 },
  proposal: { label: "Proposal", color: "#f59e0b", order: 3 },
  negotiation: { label: "Negotiation", color: "#ef4444", order: 4 },
  closed: { label: "Closed Won", color: "#22c55e", order: 5 },
};

export const STAGE_BENCHMARKS: Record<string, number> = {
  targeting: 21,
  qualified: 14,
  first_meeting: 10,
  proposal: 14,
  negotiation: 21,
};

// ─── Rights & Mandates ──────────────────────────────────────────────────────

export interface SponsorshipRight {
  name: string;
  status: StageKey;
  value: string;
  assignee: string;
  daysInStage: number;
  lastActivity: string | null;
}

export interface Mandate {
  id: number;
  property: string;
  type: string;
  scope: string;
  mandateType: "Exclusive" | "Non-Exclusive";
  season: string;
  rights: SponsorshipRight[];
  targetList: number;
  qualified: number;
  firstMeetings: number;
  proposalsSent: number;
  closed: number;
  industryExclusions: string[];
  deadline: string;
  healthScore: number;
}

export const MANDATES: Mandate[] = [
  {
    id: 1,
    property: "IBU Biathlon World Cup",
    type: "Winter Sports",
    scope: "Pan-European",
    mandateType: "Exclusive",
    season: "2026/27",
    rights: [
      { name: "Title Partner", status: "negotiation", value: "€2.1M", assignee: "Sezen A.", daysInStage: 22, lastActivity: "2026-02-28" },
      { name: "Official Timing Partner", status: "proposal", value: "€800K", assignee: "Sidney C.", daysInStage: 14, lastActivity: "2026-03-01" },
      { name: "Presenting Sponsor — Sprint", status: "qualified", value: "€450K", assignee: "Cristian T.", daysInStage: 31, lastActivity: "2026-02-18" },
    ],
    targetList: 250, qualified: 87, firstMeetings: 34, proposalsSent: 12, closed: 0,
    industryExclusions: ["Energy (Gazprom legacy)", "Automotive (BMW)"],
    deadline: "2026-05-01",
    healthScore: 72,
  },
  {
    id: 2,
    property: "1. FC Köln",
    type: "Football — Bundesliga 2",
    scope: "NRW / Regional",
    mandateType: "Exclusive",
    season: "2026/27",
    rights: [
      { name: "Main Sponsor (Jersey Front)", status: "targeting", value: "€3.5M", assignee: "Sebastian W.", daysInStage: 45, lastActivity: "2026-02-10" },
      { name: "Sleeve Partner", status: "targeting", value: "€600K", assignee: "Sebastian W.", daysInStage: 45, lastActivity: "2026-02-10" },
      { name: "Training Kit Partner", status: "qualified", value: "€350K", assignee: "Kolya K-V.", daysInStage: 18, lastActivity: "2026-02-25" },
    ],
    targetList: 80, qualified: 22, firstMeetings: 6, proposalsSent: 2, closed: 0,
    industryExclusions: ["Telecommunications (Telekom)", "Energy (RheinEnergie)", "Financial Services (DFK)", "Automotive (Ford)", "Retail (various)"],
    deadline: "2026-06-15",
    healthScore: 41,
  },
  {
    id: 3,
    property: "Icon League",
    type: "Entertainment Football",
    scope: "Germany",
    mandateType: "Exclusive",
    season: "Season 4",
    rights: [
      { name: "Presenting Partner", status: "proposal", value: "€500K", assignee: "Sezen A.", daysInStage: 8, lastActivity: "2026-03-02" },
      { name: "Official Streaming Partner", status: "negotiation", value: "€320K", assignee: "Sidney C.", daysInStage: 5, lastActivity: "2026-03-03" },
      { name: "Kit Supplier", status: "first_meeting", value: "€200K", assignee: "Cristian T.", daysInStage: 12, lastActivity: "2026-02-26" },
      { name: "Betting Partner", status: "qualified", value: "€280K", assignee: "Kolya K-V.", daysInStage: 20, lastActivity: "2026-02-20" },
    ],
    targetList: 60, qualified: 28, firstMeetings: 15, proposalsSent: 8, closed: 1,
    industryExclusions: [],
    deadline: "2026-03-18",
    healthScore: 68,
  },
  {
    id: 4,
    property: "TSG Hoffenheim",
    type: "Football — Bundesliga",
    scope: "Baden-Württemberg / National",
    mandateType: "Non-Exclusive",
    season: "2026/27",
    rights: [
      { name: "Naming Rights Partner", status: "first_meeting", value: "€4.0M", assignee: "Philipp W.", daysInStage: 28, lastActivity: "2026-02-14" },
      { name: "Sleeve Partner", status: "targeting", value: "€700K", assignee: "Cristian T.", daysInStage: 60, lastActivity: "2026-01-20" },
    ],
    targetList: 55, qualified: 14, firstMeetings: 5, proposalsSent: 1, closed: 0,
    industryExclusions: ["Software (SAP)"],
    deadline: "2026-07-01",
    healthScore: 38,
  },
  {
    id: 5,
    property: "1. FSV Mainz 05",
    type: "Football — Bundesliga",
    scope: "Rhineland-Palatinate / Hesse",
    mandateType: "Exclusive",
    season: "2027/28",
    rights: [
      { name: "Main Sponsor 2027", status: "targeting", value: "€2.8M", assignee: "Unassigned", daysInStage: 0, lastActivity: null },
    ],
    targetList: 0, qualified: 0, firstMeetings: 0, proposalsSent: 0, closed: 0,
    industryExclusions: [],
    deadline: "2026-09-30",
    healthScore: 15,
  },
  {
    id: 6,
    property: "VfL Osnabrück",
    type: "Football — 3. Liga",
    scope: "Lower Saxony / Regional",
    mandateType: "Exclusive",
    season: "2026/27",
    rights: [
      { name: "Main Sponsor", status: "proposal", value: "€180K", assignee: "Sebastian W.", daysInStage: 10, lastActivity: "2026-02-27" },
    ],
    targetList: 30, qualified: 12, firstMeetings: 7, proposalsSent: 3, closed: 0,
    industryExclusions: [],
    deadline: "2026-04-30",
    healthScore: 65,
  },
  {
    id: 7,
    property: "SC Paderborn",
    type: "Football — 2. Bundesliga",
    scope: "NRW / Regional",
    mandateType: "Exclusive",
    season: "2026/27",
    rights: [
      { name: "Main Sponsor", status: "first_meeting", value: "€220K", assignee: "Kolya K-V.", daysInStage: 15, lastActivity: "2026-02-22" },
    ],
    targetList: 25, qualified: 10, firstMeetings: 4, proposalsSent: 1, closed: 0,
    industryExclusions: [],
    deadline: "2026-05-15",
    healthScore: 55,
  },
];

// ─── Sales Team ──────────────────────────────────────────────────────────────

export interface SalesRep {
  name: string;
  role: string;
  location: string;
  activeRights: number;
  pipeline: string;
  meetings: number;
  proposals: number;
  winRate: string;
  avgCycle: number;
  activity: number;
}

export const SALES_TEAM: SalesRep[] = [
  { name: "Sezen Abtihodzheva", role: "Senior Manager", location: "Zug", activeRights: 3, pipeline: "€2.92M", meetings: 8, proposals: 4, winRate: "33%", avgCycle: 62, activity: 94 },
  { name: "Sidney Chupin", role: "Senior Sales Manager", location: "Zug", activeRights: 2, pipeline: "€1.12M", meetings: 6, proposals: 3, winRate: "25%", avgCycle: 48, activity: 87 },
  { name: "Cristian Tartaglia", role: "Marketing & Sales Mgr", location: "Zug", activeRights: 3, pipeline: "€930K", meetings: 5, proposals: 2, winRate: "20%", avgCycle: 55, activity: 72 },
  { name: "Sebastian Werners", role: "Sr Sales Mgr — FC Köln", location: "Germany", activeRights: 3, pipeline: "€4.28M", meetings: 4, proposals: 2, winRate: "—", avgCycle: 78, activity: 58 },
  { name: "Kolya Kleine-Vehn", role: "Assoc. BI & Analytics", location: "Germany", activeRights: 2, pipeline: "€500K", meetings: 3, proposals: 1, winRate: "—", avgCycle: 40, activity: 81 },
];

// ─── Computed constants ──────────────────────────────────────────────────────

export const TODAY = "2026-03-05";

export function parseValue(valueStr: string): number {
  const num = parseFloat(valueStr.replace(/[€KM,]/g, ""));
  if (valueStr.includes("M")) return num * 1_000_000;
  if (valueStr.includes("K")) return num * 1_000;
  return num;
}

export function formatValue(num: number): string {
  if (num >= 1_000_000) return `€${(num / 1_000_000).toFixed(1)}M`;
  return `€${(num / 1_000).toFixed(0)}K`;
}

export function daysUntilDeadline(deadline: string): number {
  return Math.ceil((new Date(deadline).getTime() - new Date(TODAY).getTime()) / 86_400_000);
}

// ─── Hero metrics (pre-computed) ─────────────────────────────────────────────

const allRights = MANDATES.flatMap((m) => m.rights);
const totalPipeline = allRights.reduce((s, r) => s + parseValue(r.value), 0);
const activeMandates = MANDATES.filter((m) => m.healthScore > 0);
const avgHealth = Math.round(
  activeMandates.reduce((s, m) => s + m.healthScore, 0) / activeMandates.length,
);
const staleCount = allRights.filter((r) => r.daysInStage > 30).length;
const lateStageCount = allRights.filter(
  (r) => r.status === "negotiation" || r.status === "proposal",
).length;

export const HERO_METRICS_D: IcHeroMetric[] = [
  { label: "Active Mandates", value: `${activeMandates.length}` },
  { label: "Total Pipeline", value: formatValue(totalPipeline) },
  { label: "Late Stage Deals", value: `${lateStageCount}`, delta: `${staleCount} stale`, deltaDir: staleCount > 0 ? "down" : "up" },
  { label: "Avg Mandate Health", value: `${avgHealth}`, delta: avgHealth >= 60 ? "healthy" : "at risk", deltaDir: avgHealth >= 60 ? "up" : "down" },
];

export const HERO_METRICS_W: IcHeroMetric[] = HERO_METRICS_D;

// ─── CRM Intelligence Data ───────────────────────────────────────────────────

// VIEW: Rep Activity Heatmap — weekly activity per rep over 10 weeks
export const ACTIVITY_REPS = ["Sezen A.", "Sidney C.", "Cristian T.", "Sebastian W.", "Kolya K-V.", "Philipp W."];
export const ACTIVITY_WEEKS = ["W1 Jan", "W2 Jan", "W3 Jan", "W4 Jan", "W1 Feb", "W2 Feb", "W3 Feb", "W4 Feb", "W1 Mar", "W2 Mar"];
export const ACTIVITY_HEATMAP: number[][] = [
  [18, 22, 19, 21, 24, 20, 23, 18, 25, 21],
  [15, 17, 14, 16, 18, 13, 19, 15, 16, 18],
  [12, 14, 11, 8, 6, 9, 11, 10, 13, 12],
  [10, 8, 7, 5, 4, 3, 6, 5, 7, 4],
  [14, 12, 15, 11, 13, 10, 14, 12, 11, 13],
  [4, 3, 5, 2, 3, 1, 2, 3, 4, 2],
];

export interface ActivityType {
  rep: string;
  emails: number;
  meetings: number;
  calls: number;
  notes: number;
  total: number;
}

export const ACTIVITY_TYPES: ActivityType[] = [
  { rep: "Sezen A.", emails: 45, meetings: 8, calls: 12, notes: 6, total: 71 },
  { rep: "Sidney C.", emails: 38, meetings: 6, calls: 8, notes: 4, total: 56 },
  { rep: "Cristian T.", emails: 22, meetings: 5, calls: 5, notes: 3, total: 35 },
  { rep: "Sebastian W.", emails: 18, meetings: 4, calls: 3, notes: 2, total: 27 },
  { rep: "Kolya K-V.", emails: 28, meetings: 3, calls: 7, notes: 5, total: 43 },
  { rep: "Philipp W.", emails: 8, meetings: 2, calls: 2, notes: 1, total: 13 },
];

// VIEW: Account Journey — full timeline for a single prospect
export interface TimelineEvent {
  date: string;
  type: "crm" | "cred" | "email" | "meeting" | "stage" | "note";
  event: string;
  detail: string;
  replied?: boolean;
}

export interface AccountJourney {
  company: string;
  industry: string;
  hq: string;
  revenue: string;
  mandate: string;
  right: string;
  credScore: number;
  currentStage: string;
  estimatedValue: string;
  assignee: string;
  enteredCRM: string;
  daysInPipeline: number;
  timeline: TimelineEvent[];
}

export const ACCOUNT_JOURNEY: AccountJourney = {
  company: "Haribo GmbH & Co. KG",
  industry: "FMCG / Confectionery",
  hq: "Bonn, Germany",
  revenue: "€3.4B",
  mandate: "IBU Biathlon World Cup",
  right: "Title Partner",
  credScore: 87,
  currentStage: "Negotiation",
  estimatedValue: "€2.1M",
  assignee: "Sezen A.",
  enteredCRM: "2025-09-14",
  daysInPipeline: 172,
  timeline: [
    { date: "2025-09-14", type: "crm", event: "Account created in D365", detail: "Added via Cred scorecard export — IBU Biathlon list" },
    { date: "2025-09-18", type: "cred", event: "Cred Score assigned: 87", detail: "Heritage fit (family-owned since 1920), regional HQ, FMCG category" },
    { date: "2025-09-22", type: "email", event: "Initial outreach email", detail: "Sezen A. → Head of Sponsorship. Subject: Biathlon partnership opportunity", replied: true },
    { date: "2025-09-30", type: "email", event: "Reply received", detail: "Haribo sponsorship lead expressed interest, requested overview deck" },
    { date: "2025-10-03", type: "stage", event: "Stage: Targeting → Qualified", detail: "Auto-updated via D365 business process flow" },
    { date: "2025-10-08", type: "email", event: "Overview deck sent", detail: "Sezen A. — IBU media value report + audience data attached" },
    { date: "2025-10-22", type: "meeting", event: "First meeting (virtual)", detail: "Sezen A. + Sidney C. with Haribo Head of Sponsorship + CMO. 45 min. Positive." },
    { date: "2025-10-22", type: "stage", event: "Stage: Qualified → First Meeting", detail: "" },
    { date: "2025-11-05", type: "meeting", event: "Follow-up meeting (in-person, Bonn)", detail: "Sezen A. visited Haribo HQ. Discussed media value, brand alignment, hospitality." },
    { date: "2025-11-12", type: "note", event: "Internal note", detail: "Haribo board meets December — need proposal by Nov 25 to be on agenda" },
    { date: "2025-11-20", type: "email", event: "Commercial proposal sent", detail: "€2.1M title partnership — 3 year term. Hospitality + LED + broadcast overlay." },
    { date: "2025-11-20", type: "stage", event: "Stage: First Meeting → Proposal", detail: "" },
    { date: "2025-12-18", type: "email", event: "Reply — board feedback", detail: "Haribo confirms interest. Need revised hospitality allocation + exclusivity terms." },
    { date: "2026-01-15", type: "email", event: "Revised proposal sent", detail: "Updated hospitality packages + industry exclusivity for FMCG/confectionery" },
    { date: "2026-02-04", type: "meeting", event: "Negotiation meeting", detail: "Sezen A. + Haribo legal + sponsorship. Term sheet discussion. Close target: April." },
    { date: "2026-02-04", type: "stage", event: "Stage: Proposal → Negotiation", detail: "" },
    { date: "2026-02-28", type: "meeting", event: "Latest: Final terms meeting", detail: "Sezen A. + Haribo CFO. Positive — awaiting board sign-off in March." },
  ],
};

// VIEW: Response Rate Analytics
export interface ResponseRate {
  mandate: string;
  emailsSent: number;
  replies: number;
  replyRate: number;
  meetingsBooked: number;
  meetingRate: number;
  method: string;
}

export const RESPONSE_RATES: ResponseRate[] = [
  { mandate: "IBU Biathlon", emailsSent: 312, replies: 87, replyRate: 27.9, meetingsBooked: 34, meetingRate: 10.9, method: "Scorecard-backed" },
  { mandate: "1. FC Köln", emailsSent: 145, replies: 18, replyRate: 12.4, meetingsBooked: 6, meetingRate: 4.1, method: "Standard list" },
  { mandate: "Icon League", emailsSent: 98, replies: 31, replyRate: 31.6, meetingsBooked: 15, meetingRate: 15.3, method: "Mixed" },
  { mandate: "TSG Hoffenheim", emailsSent: 72, replies: 11, replyRate: 15.3, meetingsBooked: 5, meetingRate: 6.9, method: "Standard list" },
  { mandate: "VfL Osnabrück", emailsSent: 48, replies: 14, replyRate: 29.2, meetingsBooked: 7, meetingRate: 14.6, method: "Regional targeting" },
  { mandate: "SC Paderborn", emailsSent: 35, replies: 8, replyRate: 22.9, meetingsBooked: 4, meetingRate: 11.4, method: "Regional targeting" },
];

export interface IndustryResponse {
  industry: string;
  sent: number;
  replies: number;
  rate: number;
}

export const RESPONSE_BY_INDUSTRY: IndustryResponse[] = [
  { industry: "FMCG / Food & Bev", sent: 89, replies: 28, rate: 31.5 },
  { industry: "Automotive", sent: 64, replies: 8, rate: 12.5 },
  { industry: "Technology", sent: 52, replies: 14, rate: 26.9 },
  { industry: "Crypto & Trading", sent: 47, replies: 18, rate: 38.3 },
  { industry: "Financial Services", sent: 41, replies: 5, rate: 12.2 },
  { industry: "Traditional Mfg", sent: 38, replies: 11, rate: 28.9 },
  { industry: "Media & Entertainment", sent: 34, replies: 13, rate: 38.2 },
  { industry: "Facility Services", sent: 22, replies: 8, rate: 36.4 },
];

// VIEW: Pipeline Movement Over Time — weekly snapshots
export interface PipelineSnapshot {
  week: string;
  total: number;
  deals: number;
  won: number;
  lost: number;
  newDeals: number;
}

export const PIPELINE_SNAPSHOTS: PipelineSnapshot[] = [
  { week: "W1 Jan", total: 14_200_000, deals: 11, won: 0, lost: 0, newDeals: 2 },
  { week: "W2 Jan", total: 14_200_000, deals: 11, won: 0, lost: 0, newDeals: 0 },
  { week: "W3 Jan", total: 14_800_000, deals: 12, won: 0, lost: 0, newDeals: 1 },
  { week: "W4 Jan", total: 15_200_000, deals: 13, won: 0, lost: 0, newDeals: 1 },
  { week: "W1 Feb", total: 15_200_000, deals: 13, won: 0, lost: 0, newDeals: 0 },
  { week: "W2 Feb", total: 13_800_000, deals: 12, won: 0, lost: 1, newDeals: 0 },
  { week: "W3 Feb", total: 14_500_000, deals: 13, won: 0, lost: 0, newDeals: 1 },
  { week: "W4 Feb", total: 15_900_000, deals: 14, won: 0, lost: 0, newDeals: 1 },
  { week: "W1 Mar", total: 17_000_000, deals: 15, won: 1, lost: 0, newDeals: 2 },
];

// VIEW: Contact Coverage Gaps
export interface ContactGap {
  mandate: string;
  accounts: number;
  withContacts: number;
  withCSuite: number;
  contacted: number;
  noContact: number;
  noCSuite: number;
  neverEmailed: number;
}

export const CONTACT_GAPS: ContactGap[] = [
  { mandate: "IBU Biathlon", accounts: 87, withContacts: 72, withCSuite: 41, contacted: 34, noContact: 15, noCSuite: 46, neverEmailed: 53 },
  { mandate: "1. FC Köln", accounts: 22, withContacts: 14, withCSuite: 6, contacted: 6, noContact: 8, noCSuite: 16, neverEmailed: 16 },
  { mandate: "Icon League", accounts: 28, withContacts: 24, withCSuite: 15, contacted: 15, noContact: 4, noCSuite: 13, neverEmailed: 13 },
  { mandate: "TSG Hoffenheim", accounts: 14, withContacts: 9, withCSuite: 4, contacted: 5, noContact: 5, noCSuite: 10, neverEmailed: 9 },
  { mandate: "VfL Osnabrück", accounts: 12, withContacts: 10, withCSuite: 7, contacted: 7, noContact: 2, noCSuite: 5, neverEmailed: 5 },
  { mandate: "SC Paderborn", accounts: 10, withContacts: 8, withCSuite: 5, contacted: 4, noContact: 2, noCSuite: 5, neverEmailed: 6 },
];

// VIEW: Mandate ROI — cost per lead / meeting
export interface MandateROI {
  mandate: string;
  creditsSpent: number;
  listsExported: number;
  enrichments: number;
  totalCost: number;
  leads: number;
  qualified: number;
  meetings: number;
  proposals: number;
  costPerLead: number;
  costPerQualified: number;
  costPerMeeting: number;
}

export const MANDATE_ROI: MandateROI[] = [
  { mandate: "IBU Biathlon", creditsSpent: 5000, listsExported: 3, enrichments: 420, totalCost: 5420, leads: 250, qualified: 87, meetings: 34, proposals: 12, costPerLead: 21.68, costPerQualified: 62.30, costPerMeeting: 159.41 },
  { mandate: "1. FC Köln", creditsSpent: 0, listsExported: 2, enrichments: 180, totalCost: 380, leads: 80, qualified: 22, meetings: 6, proposals: 2, costPerLead: 4.75, costPerQualified: 17.27, costPerMeeting: 63.33 },
  { mandate: "Icon League", creditsSpent: 0, listsExported: 1, enrichments: 95, totalCost: 195, leads: 60, qualified: 28, meetings: 15, proposals: 8, costPerLead: 3.25, costPerQualified: 6.96, costPerMeeting: 13.00 },
  { mandate: "VfL Osnabrück", creditsSpent: 0, listsExported: 1, enrichments: 48, totalCost: 148, leads: 30, qualified: 12, meetings: 7, proposals: 3, costPerLead: 4.93, costPerQualified: 12.33, costPerMeeting: 21.14 },
  { mandate: "SC Paderborn", creditsSpent: 0, listsExported: 1, enrichments: 40, totalCost: 140, leads: 25, qualified: 10, meetings: 4, proposals: 1, costPerLead: 5.60, costPerQualified: 14.00, costPerMeeting: 35.00 },
];
