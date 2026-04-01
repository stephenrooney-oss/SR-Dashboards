import type { IcHeroMetric } from "@/components/shared/ic-types";

// ─── Stage pipeline ──────────────────────────────────────────────────────────

export type StageKey =
  | "prospect"
  | "contacted"
  | "active_conversation"
  | "meeting_scheduled"
  | "proposal"
  | "negotiation"
  | "closed_won"
  | "declined";

export interface StageConfig {
  label: string;
  color: string;
  order: number;
}

export const STAGE_CONFIG: Record<StageKey, StageConfig> = {
  prospect: { label: "Prospect", color: "#64748b", order: 0 },
  contacted: { label: "Contacted", color: "#3b82f6", order: 1 },
  active_conversation: { label: "Active Conversation", color: "#8b5cf6", order: 2 },
  meeting_scheduled: { label: "Meeting Scheduled", color: "#0ea5e9", order: 3 },
  proposal: { label: "Proposal", color: "#f59e0b", order: 4 },
  negotiation: { label: "Negotiation", color: "#ef4444", order: 5 },
  closed_won: { label: "Closed Won", color: "#22c55e", order: 6 },
  declined: { label: "Declined", color: "#94a3b8", order: 7 },
};

// ─── Projects ────────────────────────────────────────────────────────────────

export interface SponsorshipRight {
  name: string;
  status: StageKey;
  value: string;
  assignee: string;
  daysInStage: number;
  lastActivity: string | null;
  industry?: string;
}

export interface Project {
  id: number;
  property: string;
  type: string;
  scope: string;
  season: string;
  rights: SponsorshipRight[];
  totalProspects: number;
  contacted: number;
  activeConversations: number;
  meetingsBooked: number;
  proposals: number;
  closedWon: number;
  declined: number;
  deadline: string;
  healthScore: number;
}

export const PROJECTS: Project[] = [
  {
    id: 1,
    property: "Paris Saint-Germain",
    type: "Football — Ligue 1",
    scope: "Global",
    season: "2026/27",
    rights: [
      { name: "Regional Sponsor — MENA", status: "negotiation", value: "$4.2M", assignee: "Christian R.", daysInStage: 18, lastActivity: "2026-03-15", industry: "Luxury" },
      { name: "Training Kit Partner", status: "proposal", value: "$1.8M", assignee: "Matt D.", daysInStage: 12, lastActivity: "2026-03-12", industry: "Sports Apparel" },
      { name: "Official Automotive Partner", status: "active_conversation", value: "$3.5M", assignee: "Christian R.", daysInStage: 22, lastActivity: "2026-03-08", industry: "Automotive" },
      { name: "Official Crypto Partner", status: "contacted", value: "$2.0M", assignee: "Sarah K.", daysInStage: 8, lastActivity: "2026-03-18", industry: "Crypto & Web3" },
      { name: "Sleeve Sponsor", status: "meeting_scheduled", value: "$2.8M", assignee: "Matt D.", daysInStage: 5, lastActivity: "2026-03-19", industry: "Technology" },
    ],
    totalProspects: 185,
    contacted: 124,
    activeConversations: 47,
    meetingsBooked: 22,
    proposals: 8,
    closedWon: 0,
    declined: 31,
    deadline: "2026-06-01",
    healthScore: 74,
  },
  {
    id: 2,
    property: "Tottenham Hotspur",
    type: "Football — Premier League",
    scope: "UK / Global",
    season: "2026/27",
    rights: [
      { name: "Official Airline Partner", status: "proposal", value: "$2.5M", assignee: "Sarah K.", daysInStage: 14, lastActivity: "2026-03-10", industry: "Airlines" },
      { name: "Training Ground Naming Rights", status: "active_conversation", value: "$5.0M", assignee: "Christian R.", daysInStage: 30, lastActivity: "2026-03-05", industry: "Financial Services" },
      { name: "Official Wellness Partner", status: "contacted", value: "$800K", assignee: "James L.", daysInStage: 6, lastActivity: "2026-03-17", industry: "Health & Wellness" },
      { name: "LED Perimeter — Category", status: "meeting_scheduled", value: "$1.2M", assignee: "Matt D.", daysInStage: 3, lastActivity: "2026-03-19", industry: "FMCG" },
    ],
    totalProspects: 142,
    contacted: 98,
    activeConversations: 38,
    meetingsBooked: 16,
    proposals: 5,
    closedWon: 1,
    declined: 22,
    deadline: "2026-05-15",
    healthScore: 62,
  },
];

// ─── Sales team ──────────────────────────────────────────────────────────────

export interface SalesRep {
  name: string;
  role: string;
  activeRights: number;
  pipeline: string;
  meetings: number;
  proposals: number;
  winRate: string;
  avgCycle: number;
  activity: number;
}

export const SALES_TEAM: SalesRep[] = [
  { name: "Christian Robinson", role: "Head of International Sales", activeRights: 4, pipeline: "$11.5M", meetings: 12, proposals: 5, winRate: "—", avgCycle: 55, activity: 91 },
  { name: "Matt Davies", role: "Senior Sales Manager", activeRights: 3, pipeline: "$5.8M", meetings: 8, proposals: 3, winRate: "33%", avgCycle: 42, activity: 85 },
  { name: "Sarah Kim", role: "Sales Manager", activeRights: 2, pipeline: "$4.5M", meetings: 6, proposals: 2, winRate: "25%", avgCycle: 38, activity: 78 },
  { name: "James Lawson", role: "Account Executive", activeRights: 1, pipeline: "$800K", meetings: 4, proposals: 1, winRate: "—", avgCycle: 28, activity: 72 },
];

// ─── Activity data ───────────────────────────────────────────────────────────

export const ACTIVITY_REPS = ["Christian R.", "Matt D.", "Sarah K.", "James L."];
export const ACTIVITY_WEEKS = ["W1 Feb", "W2 Feb", "W3 Feb", "W4 Feb", "W1 Mar", "W2 Mar", "W3 Mar"];

export const ACTIVITY_HEATMAP = [
  [22, 19, 24, 21, 26, 23, 20],
  [18, 15, 20, 17, 19, 16, 21],
  [14, 12, 16, 13, 15, 11, 14],
  [8, 10, 9, 11, 12, 10, 13],
];

export const ACTIVITY_TYPES = [
  { rep: "Christian R.", emails: 52, meetings: 12, calls: 15, notes: 8, total: 87 },
  { rep: "Matt D.", emails: 40, meetings: 8, calls: 10, notes: 5, total: 63 },
  { rep: "Sarah K.", emails: 32, meetings: 6, calls: 8, notes: 4, total: 50 },
  { rep: "James L.", emails: 20, meetings: 4, calls: 5, notes: 3, total: 32 },
];

// ─── Prospect status (core Excel ask) ────────────────────────────────────────

export interface ProspectStatus {
  project: string;
  total: number;
  contacted: number;
  replied: number;
  activeConversation: number;
  meetingBooked: number;
  declined: number;
  declineReasons: { reason: string; count: number }[];
}

export const PROSPECT_STATUS: ProspectStatus[] = [
  {
    project: "Paris Saint-Germain",
    total: 185,
    contacted: 124,
    replied: 78,
    activeConversation: 47,
    meetingBooked: 22,
    declined: 31,
    declineReasons: [
      { reason: "Budget constraints", count: 11 },
      { reason: "Existing partnership", count: 8 },
      { reason: "Not the right fit", count: 5 },
      { reason: "Timing — revisit next cycle", count: 4 },
      { reason: "No response after 3 follow-ups", count: 3 },
    ],
  },
  {
    project: "Tottenham Hotspur",
    total: 142,
    contacted: 98,
    replied: 62,
    activeConversation: 38,
    meetingBooked: 16,
    declined: 22,
    declineReasons: [
      { reason: "Budget constraints", count: 8 },
      { reason: "Existing partnership", count: 6 },
      { reason: "Timing — revisit next cycle", count: 4 },
      { reason: "Not the right fit", count: 3 },
      { reason: "Internal restructuring", count: 1 },
    ],
  },
];

// ─── Response rates ──────────────────────────────────────────────────────────

export interface ResponseRate {
  project: string;
  emailsSent: number;
  replies: number;
  replyRate: number;
  meetingsBooked: number;
  meetingRate: number;
  method: string;
}

export const RESPONSE_RATES: ResponseRate[] = [
  { project: "PSG", emailsSent: 380, replies: 98, replyRate: 25.8, meetingsBooked: 38, meetingRate: 10.0, method: "Scorecard-backed" },
  { project: "Tottenham", emailsSent: 290, replies: 62, replyRate: 21.4, meetingsBooked: 28, meetingRate: 9.7, method: "Mixed" },
];

export interface IndustryResponse {
  industry: string;
  sent: number;
  replies: number;
  rate: number;
}

export const RESPONSE_BY_INDUSTRY: IndustryResponse[] = [
  { industry: "Luxury & Fashion", sent: 68, replies: 24, rate: 35.3 },
  { industry: "Crypto & Web3", sent: 55, replies: 21, rate: 38.2 },
  { industry: "Automotive", sent: 72, replies: 12, rate: 16.7 },
  { industry: "Technology", sent: 64, replies: 19, rate: 29.7 },
  { industry: "FMCG / Food & Bev", sent: 58, replies: 18, rate: 31.0 },
  { industry: "Airlines / Travel", sent: 42, replies: 14, rate: 33.3 },
  { industry: "Financial Services", sent: 52, replies: 8, rate: 15.4 },
  { industry: "Health & Wellness", sent: 38, replies: 13, rate: 34.2 },
  { industry: "Sports Apparel", sent: 34, replies: 11, rate: 32.4 },
  { industry: "Betting & Gaming", sent: 28, replies: 10, rate: 35.7 },
];

// ─── Pipeline snapshots ──────────────────────────────────────────────────────

export interface PipelineSnapshot {
  week: string;
  total: number;
  deals: number;
  won: number;
  lost: number;
  newDeals: number;
}

export const PIPELINE_SNAPSHOTS: PipelineSnapshot[] = [
  { week: "W1 Feb", total: 18500000, deals: 7, won: 0, lost: 0, newDeals: 2 },
  { week: "W2 Feb", total: 19200000, deals: 8, won: 0, lost: 0, newDeals: 1 },
  { week: "W3 Feb", total: 19200000, deals: 8, won: 0, lost: 0, newDeals: 0 },
  { week: "W4 Feb", total: 20800000, deals: 9, won: 0, lost: 0, newDeals: 1 },
  { week: "W1 Mar", total: 21500000, deals: 9, won: 0, lost: 0, newDeals: 0 },
  { week: "W2 Mar", total: 22300000, deals: 10, won: 0, lost: 1, newDeals: 2 },
  { week: "W3 Mar", total: 23800000, deals: 9, won: 1, lost: 0, newDeals: 0 },
];

// ─── Contact coverage ────────────────────────────────────────────────────────

export interface ContactGap {
  project: string;
  accounts: number;
  withContacts: number;
  withCSuite: number;
  contacted: number;
  noContact: number;
  noCSuite: number;
  neverEmailed: number;
}

export const CONTACT_GAPS: ContactGap[] = [
  { project: "PSG", accounts: 185, withContacts: 152, withCSuite: 78, contacted: 124, noContact: 33, noCSuite: 107, neverEmailed: 61 },
  { project: "Tottenham", accounts: 142, withContacts: 118, withCSuite: 62, contacted: 98, noContact: 24, noCSuite: 80, neverEmailed: 44 },
];

// ─── Last activity tracker ───────────────────────────────────────────────────

export interface LastActivityRecord {
  company: string;
  project: string;
  assignee: string;
  lastActivityDate: string;
  lastActivityType: "email" | "meeting" | "call" | "note";
  stage: StageKey;
  value: string;
  industry: string;
}

export const LAST_ACTIVITY_RECORDS: LastActivityRecord[] = [
  { company: "LVMH", project: "PSG", assignee: "Christian R.", lastActivityDate: "2026-03-19", lastActivityType: "meeting", stage: "negotiation", value: "$4.2M", industry: "Luxury" },
  { company: "Emirates", project: "Tottenham", assignee: "Sarah K.", lastActivityDate: "2026-03-18", lastActivityType: "email", stage: "proposal", value: "$2.5M", industry: "Airlines" },
  { company: "Coinbase", project: "PSG", assignee: "Sarah K.", lastActivityDate: "2026-03-18", lastActivityType: "email", stage: "contacted", value: "$2.0M", industry: "Crypto & Web3" },
  { company: "Dyson", project: "Tottenham", assignee: "Matt D.", lastActivityDate: "2026-03-17", lastActivityType: "call", stage: "meeting_scheduled", value: "$1.2M", industry: "Technology" },
  { company: "Unilever", project: "Tottenham", assignee: "James L.", lastActivityDate: "2026-03-17", lastActivityType: "email", stage: "contacted", value: "$800K", industry: "FMCG" },
  { company: "Nike", project: "PSG", assignee: "Matt D.", lastActivityDate: "2026-03-15", lastActivityType: "meeting", stage: "proposal", value: "$1.8M", industry: "Sports Apparel" },
  { company: "Kering", project: "PSG", assignee: "Christian R.", lastActivityDate: "2026-03-14", lastActivityType: "email", stage: "active_conversation", value: "$3.5M", industry: "Luxury" },
  { company: "Goldman Sachs", project: "Tottenham", assignee: "Christian R.", lastActivityDate: "2026-03-12", lastActivityType: "meeting", stage: "active_conversation", value: "$5.0M", industry: "Financial Services" },
  { company: "AWS", project: "PSG", assignee: "Matt D.", lastActivityDate: "2026-03-10", lastActivityType: "email", stage: "contacted", value: "$1.5M", industry: "Technology" },
  { company: "Peloton", project: "Tottenham", assignee: "James L.", lastActivityDate: "2026-03-08", lastActivityType: "email", stage: "contacted", value: "$600K", industry: "Health & Wellness" },
  { company: "Cartier", project: "PSG", assignee: "Sarah K.", lastActivityDate: "2026-03-05", lastActivityType: "call", stage: "prospect", value: "$2.2M", industry: "Luxury" },
  { company: "Red Bull", project: "Tottenham", assignee: "Matt D.", lastActivityDate: "2026-03-03", lastActivityType: "email", stage: "prospect", value: "$1.0M", industry: "FMCG" },
  { company: "Revolut", project: "PSG", assignee: "Christian R.", lastActivityDate: "2026-02-28", lastActivityType: "email", stage: "declined", value: "$1.8M", industry: "Financial Services" },
  { company: "Samsung", project: "Tottenham", assignee: "Sarah K.", lastActivityDate: "2026-02-25", lastActivityType: "email", stage: "prospect", value: "$3.0M", industry: "Technology" },
  { company: "Gucci", project: "PSG", assignee: "Matt D.", lastActivityDate: "2026-02-20", lastActivityType: "email", stage: "prospect", value: "$2.5M", industry: "Luxury" },
  { company: "BetMGM", project: "Tottenham", assignee: "James L.", lastActivityDate: "2026-02-18", lastActivityType: "email", stage: "prospect", value: "$1.4M", industry: "Betting & Gaming" },
];

// ─── Hero metrics ────────────────────────────────────────────────────────────

export const HERO_METRICS_D: IcHeroMetric[] = [
  { label: "Pipeline Value", value: "$23.8M", delta: "+$1.5M this week", deltaDir: "up" },
  { label: "Active Conversations", value: "85", delta: "+12 since last week", deltaDir: "up" },
  { label: "Meetings This Week", value: "14", delta: "+3 vs last week", deltaDir: "up" },
  { label: "Reply Rate", value: "23.9%", delta: "Above 20% benchmark", deltaDir: "up" },
];

export const HERO_METRICS_W: IcHeroMetric[] = [
  { label: "Pipeline Value", value: "$23.8M", delta: "+$5.3M this month", deltaDir: "up" },
  { label: "Prospects Contacted", value: "222", delta: "68% of target list", deltaDir: "up" },
  { label: "Total Meetings (Q1)", value: "38", delta: "+8 vs Q4", deltaDir: "up" },
  { label: "Close Rate", value: "2.4%", delta: "1 deal closed", deltaDir: "up" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const TODAY = "2026-03-20";

export function parseValue(valueStr: string): number {
  const num = parseFloat(valueStr.replace(/[$KM,]/g, ""));
  if (valueStr.includes("M")) return num * 1_000_000;
  if (valueStr.includes("K")) return num * 1_000;
  return num;
}

export function formatValue(num: number): string {
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
  return `$${(num / 1_000).toFixed(0)}K`;
}

export function daysUntilDeadline(deadline: string): number {
  return Math.ceil((new Date(deadline).getTime() - new Date(TODAY).getTime()) / 86_400_000);
}

export function daysSinceActivity(date: string): number {
  return Math.ceil((new Date(TODAY).getTime() - new Date(date).getTime()) / 86_400_000);
}
