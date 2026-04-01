export type IcPeriod = "D" | "W";

export interface IcHeroMetric {
  label: string;
  value: string;
  delta?: string;
  deltaDir?: "up" | "down";
}
