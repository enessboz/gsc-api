"use client";

import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, FileText, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAnalysisStore } from "@/store/analysis-store";

export default function ReportsPage() {
  const router = useRouter();
  const { analysisResult } = useAnalysisStore();

  if (!analysisResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <p className="text-slate-500 mb-4">Rapor olusturmak icin once analiz yapin.</p>
        <Button onClick={() => router.push("/upload")} className="gap-2">
          <Upload className="h-4 w-4" /> Veri Yukle
        </Button>
      </div>
    );
  }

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
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Raporlar</h2>
        <p className="text-sm text-slate-500 mt-1">Analiz sonuclarinizi profesyonel rapor olarak indirin.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-50">
                <FileSpreadsheet className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-base">Excel Raporu</CardTitle>
                <CardDescription>Detayli veri tablolari ve formatli sayfalar</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="text-xs text-slate-500 space-y-1 mb-4">
              <li>- Ozet sayfasi (KPI metrikleri)</li>
              <li>- Yukselen Kelimeler tablosu</li>
              <li>- Riskli Kelimeler tablosu</li>
              <li>- Sifir Tiklama sayfasi</li>
              <li>- Dusen Sayfalar tablosu</li>
              <li>- Aksiyon Plani</li>
            </ul>
            <Button onClick={handleExportExcel} className="w-full gap-2">
              <Download className="h-4 w-4" /> Excel Indir (.xlsx)
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow opacity-75">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-50">
                <FileText className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <CardTitle className="text-base">PDF Raporu</CardTitle>
                <CardDescription>Sunum icin hazir profesyonel rapor</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="text-xs text-slate-500 space-y-1 mb-4">
              <li>- Kapak sayfasi</li>
              <li>- KPI ozet kartlari</li>
              <li>- Grafikler ve tablolar</li>
              <li>- Aksiyon plani</li>
            </ul>
            <Button variant="outline" className="w-full gap-2" disabled>
              <FileText className="h-4 w-4" /> Yakinda...
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Rapor Ozeti */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Son Analiz Ozeti</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-700">{analysisResult.risingKeywords.length}</p>
              <p className="text-xs text-green-600">Yukselen Kelime</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-700">{analysisResult.riskyKeywords.length}</p>
              <p className="text-xs text-red-600">Riskli Kelime</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg">
              <p className="text-2xl font-bold text-amber-700">{analysisResult.zeroClickPages.length}</p>
              <p className="text-xs text-amber-600">Sifir Tiklama Sayfa</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-700">{analysisResult.decliningPages.length}</p>
              <p className="text-xs text-purple-600">Dusen Sayfa</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
