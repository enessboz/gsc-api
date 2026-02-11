import type { KeywordComparison } from "@/types/gsc";
import type { AnalysisThresholds } from "@/types/analysis";

/**
 * Riskli Kelimeler: Pozisyon kaybeden, daha once iyi sirada olan kelimeler.
 * positionChange pozitif = dusus (ornegin +5 = 5 sira dustu)
 */
export function findRiskyKeywords(
  comparisons: KeywordComparison[],
  thresholds: AnalysisThresholds
): KeywordComparison[] {
  return comparisons
    .filter((kw) => {
      const posWorsened = kw.positionChange >= thresholds.riskyPositionDelta;
      const [minPos, maxPos] = thresholds.riskyPositionRange;
      const hadGoodPosition =
        kw.period1.position >= minPos && kw.period1.position <= maxPos;
      const hadVisibility =
        kw.period1.impressions >= thresholds.riskyMinImpressions;
      return posWorsened && hadGoodPosition && hadVisibility;
    })
    .sort((a, b) => {
      // Risk skoru: pozisyon degisimi * log2(gosterim) + tiklama * 0.5
      const scoreA =
        a.positionChange * Math.log2(Math.max(a.period1.impressions, 2)) +
        a.period1.clicks * 0.5;
      const scoreB =
        b.positionChange * Math.log2(Math.max(b.period1.impressions, 2)) +
        b.period1.clicks * 0.5;
      return scoreB - scoreA; // Yuksek risk oncelikli
    });
}
