"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  AlertTriangle,
  MousePointer2Off,
  TrendingDown,
  ArrowRight,
  Upload,
  BarChart3,
  Download,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAnalysisStore } from "@/store/analysis-store";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatNumber, formatPercent, formatPosition } from "@/lib/utils";
import { CTRDistributionChart } from "@/components/charts/ctr-distribution-chart";
import type { AnalysisResult } from "@/types/analysis";

const categoryConfig = [
  { key: "rising-keywords" as const, icon: TrendingUp, href: "/analysis/rising-keywords", dataKey: "risingKeywords" as const },
  { key: "risky-keywords" as const, icon: AlertTriangle, href: "/analysis/risky-keywords", dataKey: "riskyKeywords" as const },
  { key: "zero-click-pages" as const, icon: MousePointer2Off, href: "/analysis/zero-click", dataKey: "zeroClickPages" as const },
  { key: "declining-pages" as const, icon: TrendingDown, href: "/analysis/declining-pages", dataKey: "decliningPages" as const },
];

export default function AnalysisPage() {
  const router = useRouter();
  const { analysisResult } = useAnalysisStore();

  if (!analysisResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <p className="text-slate-500 mb-4">Henuz bir analiz yapilmadi.</p>
        <Button onClick={() => router.push("/upload")} className="gap-2">
          <Upload className="h-4 w-4" /> Veri Yukle
        </Button>
      </div>
    );
  }

  const { kpiSummary } = analysisResult;

  const handleExportExcel = async () => {
    const res = await fetch("/api/export/excel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(analysisResult),
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gsc-rapor-${new Date().toISOString().split("T")[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Analiz Sonuclari</h2>
          <p className="text-sm text-slate-500 mt-1">
            {analysisResult.period1Label} vs {analysisResult.period2Label} &bull;{" "}
            {formatNumber(analysisResult.totalRowsProcessed)} satir islendi
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={handleExportExcel}>
          <Download className="h-4 w-4" /> Excel Rapor Indir
        </Button>
      </div>

      {/* KPI Kartlari */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Ortalama Pozisyon"
          value={formatPosition(kpiSummary.period2.avgPosition)}
          prev={formatPosition(kpiSummary.period1.avgPosition)}
          change={kpiSummary.changes.avgPositionChange}
          isPositionMetric
        />
        <KPICard
          title="Toplam Tiklama"
          value={formatNumber(kpiSummary.period2.totalClicks)}
          prev={formatNumber(kpiSummary.period1.totalClicks)}
          change={kpiSummary.changes.clicksChangePercent}
          suffix="%"
        />
        <KPICard
          title="Toplam Gosterim"
          value={formatNumber(kpiSummary.period2.totalImpressions)}
          prev={formatNumber(kpiSummary.period1.totalImpressions)}
          change={kpiSummary.changes.impressionsChangePercent}
          suffix="%"
        />
        <KPICard
          title="Ortalama CTR"
          value={formatPercent(kpiSummary.period2.avgCTR * 100, 2)}
          prev={formatPercent(kpiSummary.period1.avgCTR * 100, 2)}
          change={kpiSummary.changes.ctrChangeAbsolute * 100}
          suffix=" puan"
        />
      </div>

      {/* Kategori Kartlari */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoryConfig.map((cat) => {
          const label = CATEGORY_LABELS[cat.key];
          const Icon = cat.icon;
          const items = analysisResult[cat.dataKey];
          return (
            <Link key={cat.key} href={cat.href}>
              <Card className={`border-l-4 ${label.borderColor} hover:shadow-md transition-shadow cursor-pointer`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${label.bgColor}`}>
                        <Icon className={`h-4 w-4 ${label.textColor}`} />
                      </div>
                      <CardTitle className="text-base">{label.title}</CardTitle>
                    </div>
                    <Badge variant={items.length > 0 ? "default" : "secondary"}>
                      {items.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-slate-500">{label.description}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-indigo-600 font-medium">
                    Detaylari Gor <ArrowRight className="h-3 w-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* CTR Dagilimi Grafigi */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4 text-indigo-600" />
            CTR Dagilimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CTRDistributionChart
            pages={getAllPages(analysisResult)}
          />
        </CardContent>
      </Card>

      {/* Aksiyon Plani */}
      {analysisResult.actionPlan.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aksiyon Plani ({analysisResult.actionPlan.length} oneri)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysisResult.actionPlan.map((action) => (
                <div
                  key={action.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <SeverityBadge severity={action.severity} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">{action.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{action.description}</p>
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

function getAllPages(result: AnalysisResult) {
  const pageMap = new Map<string, (typeof result.zeroClickPages)[0]>();
  for (const p of result.zeroClickPages) pageMap.set(p.page, p);
  for (const p of result.decliningPages) if (!pageMap.has(p.page)) pageMap.set(p.page, p);
  return Array.from(pageMap.values());
}

function KPICard({ title, value, prev, change, suffix = "", isPositionMetric = false }: {
  title: string; value: string; prev: string; change: number; suffix?: string; isPositionMetric?: boolean;
}) {
  const isPositive = isPositionMetric ? change < 0 : change > 0;
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-slate-400">Onceki: {prev}</span>
          <span className={`text-xs font-bold ${isPositive ? "text-green-600" : "text-red-500"}`}>
            {change > 0 ? "+" : ""}{change.toFixed(1)}{suffix}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const config: Record<string, { label: string; cls: string }> = {
    critical: { label: "Kritik", cls: "bg-red-100 text-red-700" },
    warning: { label: "Uyari", cls: "bg-amber-100 text-amber-700" },
    opportunity: { label: "Firsat", cls: "bg-green-100 text-green-700" },
    info: { label: "Bilgi", cls: "bg-blue-100 text-blue-700" },
  };
  const c = config[severity] || config.info;
  return <span className={`shrink-0 px-2 py-0.5 rounded text-xs font-semibold ${c.cls}`}>{c.label}</span>;
}
