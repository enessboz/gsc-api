"use client";

import { useRouter } from "next/navigation";
import { MousePointer2Off, Upload, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAnalysisStore } from "@/store/analysis-store";
import { ClicksVsImpressionsChart } from "@/components/charts/clicks-vs-impressions-chart";

export default function ZeroClickPage() {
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

  const { zeroClickPages } = analysisResult;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/analysis")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MousePointer2Off className="h-6 w-6 text-amber-500" /> Sifir Tiklama Alan Sayfalar
          </h2>
          <p className="text-sm text-slate-500">{zeroClickPages.length} sayfa gosterim aliyor ama tiklama almiyor</p>
        </div>
      </div>

      {zeroClickPages.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Tiklama vs Gosterim Dagilimi</CardTitle></CardHeader>
          <CardContent>
            <ClicksVsImpressionsChart pages={zeroClickPages} />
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
                  <th className="text-right p-3 font-medium text-slate-600">Gosterim</th>
                  <th className="text-right p-3 font-medium text-slate-600">Tiklama</th>
                  <th className="text-right p-3 font-medium text-slate-600">CTR</th>
                  <th className="text-right p-3 font-medium text-slate-600">Ort. Pozisyon</th>
                  <th className="text-right p-3 font-medium text-slate-600">Durum</th>
                </tr>
              </thead>
              <tbody>
                {zeroClickPages.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">Bu kategoride sonuc bulunamadi.</td></tr>
                ) : (
                  zeroClickPages.map((p, idx) => (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3 text-slate-800 max-w-[300px] truncate text-xs font-medium">{p.page}</td>
                      <td className="p-3 text-right text-slate-700">{p.period2.totalImpressions.toLocaleString("tr-TR")}</td>
                      <td className="p-3 text-right text-slate-700">{p.period2.totalClicks}</td>
                      <td className="p-3 text-right text-slate-500">%{(p.period2.avgCTR * 100).toFixed(2)}</td>
                      <td className="p-3 text-right text-slate-600">{p.period2.avgPosition.toFixed(1)}</td>
                      <td className="p-3 text-right">
                        {p.period2.avgPosition <= 10 ? (
                          <Badge variant="warning">Meta Sorunu</Badge>
                        ) : (
                          <Badge variant="secondary">Siralama Sorunu</Badge>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
