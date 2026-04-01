export const DS = {
  card: "rounded-xl border border-border bg-card shadow-sm",
  sectionTitle: "text-sm font-semibold text-foreground mb-3",
  kpi: {
    cell: "rounded-xl border border-border bg-card px-5 py-4 shadow-sm",
    label: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
    value: "text-2xl font-bold text-foreground mt-1",
    subtitle: "text-[11px] text-muted-foreground mt-0.5",
    grid4: "grid grid-cols-4 gap-3",
  },
  table: {
    headerCell: "px-4 py-2.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
    header: "px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
    row: "border-b border-border",
    cell: "text-sm text-foreground",
    cellPad: "px-4 py-2.5",
  },
} as const;
