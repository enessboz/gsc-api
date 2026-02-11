import type { PageComparison } from "@/types/gsc";
import type { AnalysisThresholds } from "@/types/analysis";

/**
 * Sifir Tiklama Alan Sayfalar: Gosterim alan ama tiklama almayan sayfalar.
 * CTR < 0.5% olan yuksek gosterimli sayfalar da dahil edilir.
 */
export function findZeroClickPages(
  pageComparisons: PageComparison[],
  thresholds: AnalysisThresholds
): PageComparison[] {
  return pageComparisons
    .filter((p) => {
      const hasImpressions =
        p.period2.totalImpressions >= thresholds.zeroClickMinImpressions;

      // Tam sifir tiklama
      const zeroClicks = p.period2.totalClicks === 0;

      // Neredeyse sifir tiklama (CTR < 0.5% ve yuksek gosterim)
      const nearZeroClicks =
        p.period2.avgCTR < 0.005 && p.period2.totalImpressions >= 200;

      return hasImpressions && (zeroClicks || nearZeroClicks);
    })
    .sort((a, b) => {
      // En yuksek gosterimli sayfalar once (en buyuk kayip firsat)
      return b.period2.totalImpressions - a.period2.totalImpressions;
    });
}
