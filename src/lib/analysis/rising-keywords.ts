import type { KeywordComparison } from "@/types/gsc";
import type { AnalysisThresholds } from "@/types/analysis";

/**
 * Yukselen Kelimeler: Pozisyonu iyilesen anahtar kelimeler.
 * positionChange negatif = yukselme (ornegin -5 = 5 sira yukseldi)
 */
export function findRisingKeywords(
  comparisons: KeywordComparison[],
  thresholds: AnalysisThresholds
): KeywordComparison[] {
  return comparisons
    .filter((kw) => {
      const posImproved = kw.positionChange <= thresholds.risingPositionDelta;
      const hasVisibility =
        kw.period2.impressions >= thresholds.risingMinImpressions;
      return posImproved && hasVisibility;
    })
    .sort((a, b) => {
      // En buyuk iyilesme oncelikli
      if (a.positionChange !== b.positionChange) {
        return a.positionChange - b.positionChange;
      }
      // Sonra en yuksek gosterim
      return b.period2.impressions - a.period2.impressions;
    });
}
