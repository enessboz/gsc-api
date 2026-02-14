"use client";

import { useRouter } from "next/navigation";
import { TrendingDown, Upload, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAnalysisStore } from "@/store/analysis-store";
import { TrafficChangeChart } from "@/components/charts/traffic-change-chart";

export default function DecliningPagesPage() {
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

  const { decliningPages } = analysisResult;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/analysis")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingDown className="h-6 w-6 text-purple-500" /> Trafigi Dusen Sayfalar
          </h2>
          <p className="text-sm text-slate-500">{decliningPages.length} sayfada trafik dususu tespit edildi</p>
        </div>
      </div>

      {decliningPages.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Trafik Degisimi Grafigi</CardTitle></CardHeader>
          <CardContent>
            <TrafficChangeChart data={decliningPages} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="text-left p-3 font-medium text-slate-600">Sayfa</th>
                  <th className="text-right p-3 font-medium text-slate-600">Eski Tiklama</th>
                  <th className="text-right p-3 font-medium text-slate-600">Yeni Tiklama</th>
                  <th className="text-right p-3 font-medium text-slate-600">Degisim</th>
                  <th className="text-right p-3 font-medium text-slate-600">Poz. Degisim</th>
                  <th className="text-right p-3 font-medium text-slate-600">Ciddiyet</th>
                </tr>
              </thead>
              <tbody>
                {decliningPages.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">Bu kategoride sonuc bulunamadi.</td></tr>
                ) : (
                  decliningPages.map((p, idx) => {
                    const severity = p.clicksChangePercent <= -50 && p.period1.totalClicks >= 50
                      ? "critical" : p.clicksChangePercent <= -30 ? "warning" : "info";
                    return (
                      <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 text-slate-800 max-w-[300px] truncate text-xs font-medium">{p.page}</td>
                        <td className="p-3 text-right text-slate-600">{p.period1.totalClicks}</td>
                        <td className="p-3 text-right text-slate-800 font-medium">{p.period2.totalClicks}</td>
                        <td className="p-3 text-right">
                          <span className="text-red-600 font-bold">%{p.clicksChangePercent.toFixed(0)}</span>
                        </td>
                        <td className="p-3 text-right text-slate-600">
                          {p.avgPositionChange > 0 ? "+" : ""}{p.avgPositionChange.toFixed(1)}
                        </td>
                        <td className="p-3 text-right">
                          <Badge variant={severity === "critical" ? "destructive" : severity === "warning" ? "warning" : "secondary"}>
                            {severity === "critical" ? "Kritik" : severity === "warning" ? "Uyari" : "Izle"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
