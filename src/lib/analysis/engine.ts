import type { GSCPeriodData, KeywordComparison, PageComparison } from "@/types/gsc";
import type { AnalysisResult, AnalysisThresholds } from "@/types/analysis";
import { DEFAULT_THRESHOLDS } from "@/lib/constants";
import { calculateKPIs } from "./metrics";
import { findRisingKeywords } from "./rising-keywords";
import { findRiskyKeywords } from "./risky-keywords";
import { findZeroClickPages } from "./zero-click";
import { findDecliningPages } from "./declining-pages";
import { generateActionPlan } from "./action-plans";
import { v4 as uuidv4 } from "uuid";
import { percentChange } from "@/lib/utils";

/**
 * Iki donem verisini query+page ciftine gore birlestirir.
 */
function joinKeywordData(
  period1: GSCPeriodData,
  period2: GSCPeriodData
): KeywordComparison[] {
  const makeKey = (query: string, page: string) => `${query}|||${page}`;

  const p1Map = new Map<string, (typeof period1.rows)[0]>();
  for (const row of period1.rows) {
    p1Map.set(makeKey(row.query, row.page), row);
  }

  const p2Map = new Map<string, (typeof period2.rows)[0]>();
  for (const row of period2.rows) {
    p2Map.set(makeKey(row.query, row.page), row);
  }

  const allKeys = new Set([...p1Map.keys(), ...p2Map.keys()]);
  const comparisons: KeywordComparison[] = [];

  for (const key of allKeys) {
    const p1 = p1Map.get(key);
    const p2 = p2Map.get(key);

    const [query, page] = key.split("|||");

    const p1Data = p1
      ? {
          clicks: p1.clicks,
          impressions: p1.impressions,
          ctr: p1.ctr,
          position: p1.position,
        }
      : { clicks: 0, impressions: 0, ctr: 0, position: 100 };

    const p2Data = p2
      ? {
          clicks: p2.clicks,
          impressions: p2.impressions,
          ctr: p2.ctr,
          position: p2.position,
        }
      : { clicks: 0, impressions: 0, ctr: 0, position: 100 };

    comparisons.push({
      query,
      page,
      period1: p1Data,
      period2: p2Data,
      positionChange: p2Data.position - p1Data.position,
      clicksChange: p2Data.clicks - p1Data.clicks,
      impressionsChange: p2Data.impressions - p1Data.impressions,
      ctrChange: p2Data.ctr - p1Data.ctr,
      clicksChangePercent: percentChange(p1Data.clicks, p2Data.clicks),
      impressionsChangePercent: percentChange(
        p1Data.impressions,
        p2Data.impressions
      ),
    });
  }

  return comparisons;
}

/**
 * Anahtar kelime karsilastirmalarini sayfa bazinda toplulastirir.
 */
function aggregatePageData(
  comparisons: KeywordComparison[]
): PageComparison[] {
  const pageMap = new Map<
    string,
    {
      p1Clicks: number;
      p1Impressions: number;
      p1PosSum: number;
      p1ImpSum: number;
      p1Keywords: Set<string>;
      p2Clicks: number;
      p2Impressions: number;
      p2PosSum: number;
      p2ImpSum: number;
      p2Keywords: Set<string>;
    }
  >();

  for (const kw of comparisons) {
    if (!pageMap.has(kw.page)) {
      pageMap.set(kw.page, {
        p1Clicks: 0,
        p1Impressions: 0,
        p1PosSum: 0,
        p1ImpSum: 0,
        p1Keywords: new Set(),
        p2Clicks: 0,
        p2Impressions: 0,
        p2PosSum: 0,
        p2ImpSum: 0,
        p2Keywords: new Set(),
      });
    }

    const agg = pageMap.get(kw.page)!;
    agg.p1Clicks += kw.period1.clicks;
    agg.p1Impressions += kw.period1.impressions;
    agg.p1PosSum += kw.period1.position * kw.period1.impressions;
    agg.p1ImpSum += kw.period1.impressions;
    if (kw.period1.impressions > 0) agg.p1Keywords.add(kw.query);

    agg.p2Clicks += kw.period2.clicks;
    agg.p2Impressions += kw.period2.impressions;
    agg.p2PosSum += kw.period2.position * kw.period2.impressions;
    agg.p2ImpSum += kw.period2.impressions;
    if (kw.period2.impressions > 0) agg.p2Keywords.add(kw.query);
  }

  const pages: PageComparison[] = [];

  for (const [page, agg] of pageMap) {
    const p1AvgPos = agg.p1ImpSum > 0 ? agg.p1PosSum / agg.p1ImpSum : 0;
    const p2AvgPos = agg.p2ImpSum > 0 ? agg.p2PosSum / agg.p2ImpSum : 0;
    const p1CTR =
      agg.p1Impressions > 0 ? agg.p1Clicks / agg.p1Impressions : 0;
    const p2CTR =
      agg.p2Impressions > 0 ? agg.p2Clicks / agg.p2Impressions : 0;

    pages.push({
      page,
      period1: {
        totalClicks: agg.p1Clicks,
        totalImpressions: agg.p1Impressions,
        avgCTR: p1CTR,
        avgPosition: p1AvgPos,
        keywordCount: agg.p1Keywords.size,
      },
      period2: {
        totalClicks: agg.p2Clicks,
        totalImpressions: agg.p2Impressions,
        avgCTR: p2CTR,
        avgPosition: p2AvgPos,
        keywordCount: agg.p2Keywords.size,
      },
      clicksChange: agg.p2Clicks - agg.p1Clicks,
      clicksChangePercent: percentChange(agg.p1Clicks, agg.p2Clicks),
      impressionsChange: agg.p2Impressions - agg.p1Impressions,
      impressionsChangePercent: percentChange(
        agg.p1Impressions,
        agg.p2Impressions
      ),
      avgPositionChange: p2AvgPos - p1AvgPos,
    });
  }

  return pages;
}

/**
 * Ana analiz fonksiyonu: iki donem verisini alir, tum analizleri calistirir.
 */
export function runAnalysis(
  period1: GSCPeriodData,
  period2: GSCPeriodData,
  fileName: string,
  customThresholds?: Partial<AnalysisThresholds>
): AnalysisResult {
  const thresholds = { ...DEFAULT_THRESHOLDS, ...customThresholds };

  // 1. Veri birlestirme
  const keywordComparisons = joinKeywordData(period1, period2);
  const pageComparisons = aggregatePageData(keywordComparisons);

  // 2. Kategorizasyon
  const risingKeywords = findRisingKeywords(keywordComparisons, thresholds);
  const riskyKeywords = findRiskyKeywords(keywordComparisons, thresholds);
  const zeroClickPages = findZeroClickPages(pageComparisons, thresholds);
  const decliningPages = findDecliningPages(pageComparisons, thresholds);

  // 3. KPI hesaplama
  const kpiSummary = calculateKPIs(period1, period2);

  // 4. Aksiyon plani olusturma
  const actionPlan = generateActionPlan(
    risingKeywords,
    riskyKeywords,
    zeroClickPages,
    decliningPages
  );

  return {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    fileName,
    kpiSummary,
    risingKeywords,
    riskyKeywords,
    zeroClickPages,
    decliningPages,
    actionPlan,
    period1Label: period1.label,
    period2Label: period2.label,
    totalRowsProcessed: period1.rows.length + period2.rows.length,
  };
}
