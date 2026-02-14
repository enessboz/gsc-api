"use client";

import Link from "next/link";
import {
  Upload,
  TrendingUp,
  AlertTriangle,
  MousePointer2Off,
  TrendingDown,
  ArrowRight,
  BarChart3,
  FileSpreadsheet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAnalysisStore } from "@/store/analysis-store";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatNumber, formatPercent, formatPosition } from "@/lib/utils";

const categoryIcons = {
  "rising-keywords": TrendingUp,
  "risky-keywords": AlertTriangle,
  "zero-click-pages": MousePointer2Off,
  "declining-pages": TrendingDown,
};

export default function DashboardPage() {
  const { analysisResult } = useAnalysisStore();

  if (!analysisResult) {
    return <EmptyDashboard />;
  }

  const { kpiSummary, risingKeywords, riskyKeywords, zeroClickPages, decliningPages, actionPlan } =
    analysisResult;

  const categories = [
    { key: "rising-keywords" as const, data: risingKeywords, href: "/analysis/rising-keywords" },
    { key: "risky-keywords" as const, data: riskyKeywords, href: "/analysis/risky-keywords" },
    { key: "zero-click-pages" as const, data: zeroClickPages, href: "/analysis/zero-click" },
    { key: "declining-pages" as const, data: decliningPages, href: "/analysis/declining-pages" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Genel Bakis</h2>
        <p className="text-sm text-slate-500 mt-1">
          {analysisResult.period1Label} vs {analysisResult.period2Label} karsilastirmasi
        </p>
      </div>

      {/* KPI Kartlari */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Ortalama Pozisyon"
          value={formatPosition(kpiSummary.period2.avgPosition)}
          change={kpiSummary.changes.avgPositionChange}
          isPositionMetric
        />
        <KPICard
          title="Toplam Tiklama"
          value={formatNumber(kpiSummary.period2.totalClicks)}
          change={kpiSummary.changes.clicksChangePercent}
          suffix="%"
        />
        <KPICard
          title="Toplam Gosterim"
          value={formatNumber(kpiSummary.period2.totalImpressions)}
          change={kpiSummary.changes.impressionsChangePercent}
          suffix="%"
        />
        <KPICard
          title="Ortalama TO (CTR)"
          value={formatPercent(kpiSummary.period2.avgCTR * 100, 2)}
          change={kpiSummary.changes.ctrChangeAbsolute * 100}
          suffix=" puan"
        />
      </div>

      {/* Kategori Kartlari */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const label = CATEGORY_LABELS[cat.key];
          const Icon = categoryIcons[cat.key];
          return (
            <Card key={cat.key} className={`border-l-4 ${label.borderColor}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg ${label.bgColor}`}>
                      <Icon className={`h-4.5 w-4.5 ${label.textColor}`} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{label.title}</CardTitle>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {cat.data.length} sonuc bulundu
                      </p>
                    </div>
                  </div>
                  <Link href={cat.href}>
                    <Button variant="ghost" size="sm" className="text-xs">
                      Tumu <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {cat.data.length === 0 ? (
                  <p className="text-sm text-slate-400">Bu kategoride sonuc bulunamadi.</p>
                ) : (
                  <div className="space-y-2">
                    {cat.data.slice(0, 3).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                      >
                        <span className="text-slate-700 truncate max-w-[70%]">
                          {"query" in item ? item.query : item.page}
                        </span>
                        <span className={`text-xs font-medium ${label.textColor}`}>
                          {"positionChange" in item
                            ? `${item.positionChange > 0 ? "+" : ""}${item.positionChange.toFixed(1)} poz.`
                            : `${item.clicksChangePercent > 0 ? "+" : ""}${item.clicksChangePercent.toFixed(0)}%`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Aksiyon Plani Onizleme */}
      {actionPlan.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Aksiyon Plani
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {actionPlan.slice(0, 5).map((action) => (
                <div
                  key={action.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-xs font-semibold ${
                      action.severity === "critical"
                        ? "bg-red-100 text-red-700"
                        : action.severity === "warning"
                          ? "bg-amber-100 text-amber-700"
                          : action.severity === "opportunity"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {action.severity === "critical"
                      ? "Kritik"
                      : action.severity === "warning"
                        ? "Uyari"
                        : action.severity === "opportunity"
                          ? "Firsat"
                          : "Bilgi"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">{action.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {action.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function KPICard({
  title,
  value,
  change,
  suffix = "",
  isPositionMetric = false,
}: {
  title: string;
  value: string;
  change: number;
  suffix?: string;
  isPositionMetric?: boolean;
}) {
  // Pozisyon icin: negatif degisim iyi (pozisyon yukseldi)
  const isPositive = isPositionMetric ? change < 0 : change > 0;
  const changeText = `${change > 0 ? "+" : ""}${change.toFixed(1)}${suffix}`;

  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="flex items-end justify-between mt-2">
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <span
            className={`text-sm font-semibold ${
              isPositive ? "text-green-600" : "text-red-500"
            }`}
          >
            {changeText}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyDashboard() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
      <div className="p-4 rounded-2xl bg-indigo-50 mb-6">
        <FileSpreadsheet className="h-12 w-12 text-indigo-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Hosgeldiniz!
      </h2>
      <p className="text-slate-500 text-center max-w-md mb-6">
        Google Search Console verilerinizi analiz etmeye baslamak icin
        bir Excel dosyasi yukleyin.
      </p>
      <Link href="/upload">
        <Button size="lg" className="gap-2">
          <Upload className="h-4.5 w-4.5" />
          Veri Yukle
        </Button>
      </Link>
    </div>
  );
}
