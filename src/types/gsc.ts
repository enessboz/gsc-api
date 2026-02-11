/** GSC Excel verisinden okunan tek bir satir */
export interface GSCRawRow {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

/** Tek bir donem icin parse edilmis veri */
export interface GSCPeriodData {
  label: string;
  startDate?: string;
  endDate?: string;
  rows: GSCRawRow[];
}

/** Iki donem karsilastirmasi - anahtar kelime bazinda */
export interface KeywordComparison {
  query: string;
  page: string;

  period1: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };

  period2: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };

  positionChange: number;
  clicksChange: number;
  impressionsChange: number;
  ctrChange: number;
  clicksChangePercent: number;
  impressionsChangePercent: number;
}

/** Iki donem karsilastirmasi - sayfa bazinda */
export interface PageComparison {
  page: string;

  period1: {
    totalClicks: number;
    totalImpressions: number;
    avgCTR: number;
    avgPosition: number;
    keywordCount: number;
  };

  period2: {
    totalClicks: number;
    totalImpressions: number;
    avgCTR: number;
    avgPosition: number;
    keywordCount: number;
  };

  clicksChange: number;
  clicksChangePercent: number;
  impressionsChange: number;
  impressionsChangePercent: number;
  avgPositionChange: number;
}
