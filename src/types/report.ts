export type ReportFormat = "pdf" | "excel" | "png";

export interface ReportConfig {
  title: string;
  subtitle?: string;
  includeSections: {
    kpiSummary: boolean;
    risingKeywords: boolean;
    riskyKeywords: boolean;
    zeroClickPages: boolean;
    decliningPages: boolean;
    actionPlan: boolean;
    charts: boolean;
  };
  maxItemsPerSection: number;
  format: ReportFormat;
}
