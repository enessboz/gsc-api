import type { PageComparison } from "@/types/gsc";
import type { AnalysisThresholds } from "@/types/analysis";

/**
 * Trafigi Dusen Sayfalar: Tiklama sayisi belirgin sekilde azalan sayfalar.
 */
export function findDecliningPages(
  pageComparisons: PageComparison[],
  thresholds: AnalysisThresholds
): PageComparison[] {
  return pageComparisons
    .filter((p) => {
      const hadTraffic =
        p.period1.totalClicks >= thresholds.decliningMinPreviousClicks;
      const clicksDropped =
        p.clicksChangePercent <= thresholds.decliningClicksPercent;
      return hadTraffic && clicksDropped;
    })
    .sort((a, b) => {
      // En buyuk mutlak kayip once
      return a.clicksChange - b.clicksChange;
    });
}

/**
 * Sayfa icin ciddiyet seviyesi belirle.
 */
export function getPageSeverity(
  page: PageComparison
): "critical" | "warning" | "info" {
  if (
    page.clicksChangePercent <= -50 &&
    page.period1.totalClicks >= 50
  ) {
    return "critical";
  }
  if (
    page.clicksChangePercent <= -20 ||
    page.avgPositionChange >= 5
  ) {
    return "warning";
  }
  return "info";
}
