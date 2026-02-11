export interface ExcelSheetInfo {
  name: string;
  rowCount: number;
  columns: string[];
  detectedType: "queries" | "pages" | "unknown";
  sampleRows: Record<string, unknown>[];
}

export interface ColumnMapping {
  query?: string;
  page?: string;
  clicks?: string;
  impressions?: string;
  ctr?: string;
  position?: string;
}

export interface ExcelParseResult {
  fileName: string;
  fileSize: number;
  sheets: ExcelSheetInfo[];
  suggestedMappings: Record<string, ColumnMapping>;
}
