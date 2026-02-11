import type { GSCPeriodData, GSCRawRow } from "@/types/gsc";
import type { KPISummary } from "@/types/analysis";

function calcPeriodMetrics(rows: GSCRawRow[]) {
  const totalClicks = rows.reduce((sum, r) => sum + r.clicks, 0);
  const totalImpressions = rows.reduce((sum, r) => sum + r.impressions, 0);

  // Gosterim agirliklari ortalama pozisyon (daha dogru sonuc verir)
  const avgPosition =
    totalImpressions > 0
      ? rows.reduce((sum, r) => sum + r.position * r.impressions, 0) /
        totalImpressions
      : 0;

  const avgCTR = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const totalKeywords = new Set(rows.map((r) => r.query)).size;
  const totalPages = new Set(rows.map((r) => r.page)).size;

  return {
    avgPosition,
    totalClicks,
    totalImpressions,
    avgCTR,
    totalKeywords,
    totalPages,
  };
}

export function calculateKPIs(
  period1: GSCPeriodData,
  period2: GSCPeriodData
): KPISummary {
  const p1 = calcPeriodMetrics(period1.rows);
  const p2 = calcPeriodMetrics(period2.rows);

  const p1Keywords = new Set(period1.rows.map((r) => r.query));
  const p2Keywords = new Set(period2.rows.map((r) => r.query));

  let newKeywords = 0;
  let lostKeywords = 0;

  for (const kw of p2Keywords) {
    if (!p1Keywords.has(kw)) newKeywords++;
  }
  for (const kw of p1Keywords) {
    if (!p2Keywords.has(kw)) lostKeywords++;
  }

  return {
    period1: p1,
    period2: p2,
    changes: {
      avgPositionChange: p2.avgPosition - p1.avgPosition,
      clicksChangePercent:
        p1.totalClicks > 0
          ? ((p2.totalClicks - p1.totalClicks) / p1.totalClicks) * 100
          : p2.totalClicks > 0
            ? 100
            : 0,
      impressionsChangePercent:
        p1.totalImpressions > 0
          ? ((p2.totalImpressions - p1.totalImpressions) /
              p1.totalImpressions) *
            100
          : p2.totalImpressions > 0
            ? 100
            : 0,
      ctrChangeAbsolute: p2.avgCTR - p1.avgCTR,
      newKeywords,
      lostKeywords,
    },
  };
}
