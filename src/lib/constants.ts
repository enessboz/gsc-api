import type { AnalysisThresholds } from "@/types/analysis";

export const DEFAULT_THRESHOLDS: AnalysisThresholds = {
  risingPositionDelta: -3,
  risingMinImpressions: 10,
  riskyPositionDelta: 3,
  riskyMinImpressions: 50,
  riskyPositionRange: [1, 20],
  zeroClickMinImpressions: 100,
  decliningClicksPercent: -20,
  decliningMinPreviousClicks: 10,
};

export const CATEGORY_LABELS = {
  "rising-keywords": {
    title: "Yukselen Kelimeler",
    description: "Pozisyonu iyilesen anahtar kelimeler",
    color: "#22c55e",
    bgColor: "bg-green-50",
    textColor: "text-green-700",
    borderColor: "border-green-200",
    icon: "TrendingUp",
  },
  "risky-keywords": {
    title: "Riskli Kelimeler",
    description: "Pozisyon kaybeden anahtar kelimeler",
    color: "#ef4444",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    borderColor: "border-red-200",
    icon: "AlertTriangle",
  },
  "zero-click-pages": {
    title: "Sifir Tiklama Alan Sayfalar",
    description: "Gosterim alan ama tiklama almayan sayfalar",
    color: "#f59e0b",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    borderColor: "border-amber-200",
    icon: "MousePointer2Off",
  },
  "declining-pages": {
    title: "Trafigi Dusen Sayfalar",
    description: "Tiklama sayisi azalan sayfalar",
    color: "#8b5cf6",
    bgColor: "bg-purple-50",
    textColor: "text-purple-700",
    borderColor: "border-purple-200",
    icon: "TrendingDown",
  },
} as const;

export const SEVERITY_LABELS = {
  critical: { label: "Kritik", color: "bg-red-100 text-red-800" },
  warning: { label: "Uyari", color: "bg-amber-100 text-amber-800" },
  opportunity: { label: "Firsat", color: "bg-green-100 text-green-800" },
  info: { label: "Bilgi", color: "bg-blue-100 text-blue-800" },
} as const;

/** GSC Excel kolon basliklarini eslestirme (Turkce + Ingilizce) */
export const COLUMN_HEADER_ALIASES: Record<string, string[]> = {
  query: [
    "query",
    "queries",
    "sorgu",
    "anahtar kelime",
    "keyword",
    "keywords",
    "top queries",
    "search query",
  ],
  page: [
    "page",
    "pages",
    "sayfa",
    "url",
    "landing page",
    "top pages",
    "sayfalar",
  ],
  clicks: ["clicks", "tiklama", "tiklamalar", "click", "toplam tiklama"],
  impressions: [
    "impressions",
    "gosterim",
    "gosterimler",
    "impression",
    "toplam gosterim",
  ],
  ctr: ["ctr", "click through rate", "to", "tiklama orani", "tiklanma orani"],
  position: [
    "position",
    "pozisyon",
    "ortalama pozisyon",
    "average position",
    "avg position",
    "sira",
  ],
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ACCEPTED_FILE_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

export const CHART_COLORS = {
  positive: "#22c55e",
  negative: "#ef4444",
  warning: "#f59e0b",
  info: "#3b82f6",
  neutral: "#64748b",
  primary: "#6366f1",
  secondary: "#8b5cf6",
};
