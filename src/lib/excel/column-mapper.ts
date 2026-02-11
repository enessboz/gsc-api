import { COLUMN_HEADER_ALIASES } from "@/lib/constants";
import type { ColumnMapping } from "@/types/excel";

/**
 * Kolon basliklarini normalize eder (kucuk harf, bosluk temizleme).
 */
function normalizeHeader(header: string): string {
  return header.toLowerCase().trim();
}

/**
 * Verilen kolon basliklarindan GSC alanlarini otomatik olarak eslestirir.
 */
export function autoDetectColumns(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  const normalizedHeaders = headers.map(normalizeHeader);

  for (const [field, aliases] of Object.entries(COLUMN_HEADER_ALIASES)) {
    for (const alias of aliases) {
      const idx = normalizedHeaders.indexOf(normalizeHeader(alias));
      if (idx !== -1) {
        (mapping as Record<string, string>)[field] = headers[idx];
        break;
      }
    }
  }

  return mapping;
}

/**
 * Eslestirmenin yeterli olup olmadigini kontrol eder.
 * En az query/page + clicks/impressions olmali.
 */
export function isMappingValid(mapping: ColumnMapping): boolean {
  const hasIdentifier = !!(mapping.query || mapping.page);
  const hasMetric = !!(mapping.clicks || mapping.impressions);
  return hasIdentifier && hasMetric;
}

/**
 * Eslestirmede eksik zorunlu alanlari dondurur.
 */
export function getMissingFields(mapping: ColumnMapping): string[] {
  const missing: string[] = [];
  if (!mapping.query) missing.push("query");
  if (!mapping.page) missing.push("page");
  if (!mapping.clicks) missing.push("clicks");
  if (!mapping.impressions) missing.push("impressions");
  if (!mapping.position) missing.push("position");
  return missing;
}
