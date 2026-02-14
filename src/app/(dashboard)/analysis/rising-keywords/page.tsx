"use client";

import { useRouter } from "next/navigation";
import { TrendingUp, Upload, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAnalysisStore } from "@/store/analysis-store";
import { PositionChangeChart } from "@/components/charts/position-change-chart";

export default function RisingKeywordsPage() {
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

  const { risingKeywords } = analysisResult;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/analysis")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-green-600" /> Yukselen Kelimeler
          </h2>
          <p className="text-sm text-slate-500">{risingKeywords.length} anahtar kelime yukseliste</p>
        </div>
      </div>

      {risingKeywords.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Pozisyon Degisimi Grafigi</CardTitle></CardHeader>
          <CardContent>
            <PositionChangeChart data={risingKeywords} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="text-left p-3 font-medium text-slate-600">Anahtar Kelime</th>
                  <th className="text-left p-3 font-medium text-slate-600">Sayfa</th>
                  <th className="text-right p-3 font-medium text-slate-600">Eski Poz.</th>
                  <th className="text-right p-3 font-medium text-slate-600">Yeni Poz.</th>
                  <th className="text-right p-3 font-medium text-slate-600">Degisim</th>
                  <th className="text-right p-3 font-medium text-slate-600">Tiklama</th>
                  <th className="text-right p-3 font-medium text-slate-600">Gosterim</th>
                </tr>
              </thead>
              <tbody>
                {risingKeywords.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-400">Bu kategoride sonuc bulunamadi.</td></tr>
                ) : (
                  risingKeywords.map((kw, idx) => (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-800 max-w-[200px] truncate">{kw.query}</td>
                      <td className="p-3 text-slate-500 max-w-[200px] truncate text-xs">{kw.page}</td>
                      <td className="p-3 text-right text-slate-600">{kw.period1.position.toFixed(1)}</td>
                      <td className="p-3 text-right text-slate-800 font-medium">{kw.period2.position.toFixed(1)}</td>
                      <td className="p-3 text-right">
                        <Badge variant="success">{kw.positionChange.toFixed(1)}</Badge>
                      </td>
                      <td className="p-3 text-right text-slate-700">{kw.period2.clicks}</td>
                      <td className="p-3 text-right text-slate-500">{kw.period2.impressions}</td>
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
