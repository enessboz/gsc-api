import type { KeywordComparison, PageComparison } from "./gsc";

export type AnalysisCategory =
  | "rising-keywords"
  | "risky-keywords"
  | "zero-click-pages"
  | "declining-pages";

export type ActionSeverity = "critical" | "warning" | "opportunity" | "info";

export interface ActionPlanItem {
  id: string;
  category: AnalysisCategory;
  severity: ActionSeverity;
  title: string;
  description: string;
  affectedQuery?: string;
  affectedPage?: string;
  metric: string;
  currentValue: number;
  previousValue?: number;
}

export interface KPISummary {
  period1: {
    avgPosition: number;
    totalClicks: number;
    totalImpressions: number;
    avgCTR: number;
    totalKeywords: number;
    totalPages: number;
  };
  period2: {
    avgPosition: number;
    totalClicks: number;
    totalImpressions: number;
    avgCTR: number;
    totalKeywords: number;
    totalPages: number;
  };
  changes: {
    avgPositionChange: number;
    clicksChangePercent: number;
    impressionsChangePercent: number;
    ctrChangeAbsolute: number;
    newKeywords: number;
    lostKeywords: number;
  };
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  fileName: string;

  kpiSummary: KPISummary;

  risingKeywords: KeywordComparison[];
  riskyKeywords: KeywordComparison[];
  zeroClickPages: PageComparison[];
  decliningPages: PageComparison[];

  actionPlan: ActionPlanItem[];

  period1Label: string;
  period2Label: string;
  totalRowsProcessed: number;
}

export interface AnalysisThresholds {
  risingPositionDelta: number;
  risingMinImpressions: number;
  riskyPositionDelta: number;
  riskyMinImpressions: number;
  riskyPositionRange: [number, number];
  zeroClickMinImpressions: number;
  decliningClicksPercent: number;
  decliningMinPreviousClicks: number;
}
