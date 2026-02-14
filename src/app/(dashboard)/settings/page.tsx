"use client";

import { useState } from "react";
import { Settings, Save, RotateCcw, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DEFAULT_THRESHOLDS } from "@/lib/constants";
import type { AnalysisThresholds } from "@/types/analysis";

export default function SettingsPage() {
  const [thresholds, setThresholds] = useState<AnalysisThresholds>({ ...DEFAULT_THRESHOLDS });
  const [saved, setSaved] = useState(false);

  const handleReset = () => {
    setThresholds({ ...DEFAULT_THRESHOLDS });
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateThreshold = (key: keyof AnalysisThresholds, value: number) => {
    setThresholds((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="h-6 w-6 text-slate-600" /> Ayarlar
        </h2>
        <p className="text-sm text-slate-500 mt-1">Analiz esik degerlerini ozellestirebilirsiniz.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Yukselen Kelimeler Esikleri</CardTitle>
          <CardDescription>Hangi kelimelerin &quot;yukselen&quot; sayilacagini belirler.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ThresholdInput
            label="Minimum pozisyon iyilesmesi"
            description="Kac sira yukselme gerekli (negatif deger)"
            value={thresholds.risingPositionDelta}
            onChange={(v) => updateThreshold("risingPositionDelta", v)}
            min={-20}
            max={-1}
          />
          <ThresholdInput
            label="Minimum gosterim"
            description="En az kac gosterim olmali"
            value={thresholds.risingMinImpressions}
            onChange={(v) => updateThreshold("risingMinImpressions", v)}
            min={1}
            max={1000}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riskli Kelimeler Esikleri</CardTitle>
          <CardDescription>Risk altindaki kelimelerin tespiti icin esik degerleri.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ThresholdInput
            label="Minimum pozisyon kaybi"
            description="Kac sira dusus risk olusturur"
            value={thresholds.riskyPositionDelta}
            onChange={(v) => updateThreshold("riskyPositionDelta", v)}
            min={1}
            max={20}
          />
          <ThresholdInput
            label="Minimum gosterim"
            description="Risk tespiti icin minimum gosterim"
            value={thresholds.riskyMinImpressions}
            onChange={(v) => updateThreshold("riskyMinImpressions", v)}
            min={1}
            max={1000}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sifir Tiklama Esikleri</CardTitle>
        </CardHeader>
        <CardContent>
          <ThresholdInput
            label="Minimum gosterim"
            description="Bu gosterim uzerindeki sayfalar raporlanir"
            value={thresholds.zeroClickMinImpressions}
            onChange={(v) => updateThreshold("zeroClickMinImpressions", v)}
            min={10}
            max={5000}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Trafik Dususu Esikleri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ThresholdInput
            label="Minimum dusus yuzdesi"
            description="Yuzde kac dusus alarm olusturur (negatif)"
            value={thresholds.decliningClicksPercent}
            onChange={(v) => updateThreshold("decliningClicksPercent", v)}
            min={-80}
            max={-5}
          />
          <ThresholdInput
            label="Minimum onceki tiklama"
            description="Onceki donemde en az kac tiklama olmali"
            value={thresholds.decliningMinPreviousClicks}
            onChange={(v) => updateThreshold("decliningMinPreviousClicks", v)}
            min={1}
            max={500}
          />
        </CardContent>
      </Card>

      {/* GSC API Bilgisi */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-500" /> GSC API Limitleri (Referans)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-slate-600 space-y-1">
            <p>- Dakikada 1.200 sorgu (site basina, kullanici basina)</p>
            <p>- Gunluk 30.000.000 sorgu (proje basina)</p>
            <p>- API cagrisinda maksimum 25.000 satir</p>
            <p>- Veri tazeligi: 2-3 gun gecikme</p>
            <p>- Gecmis veri erisimi: 16 ay</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={handleReset} className="gap-2">
          <RotateCcw className="h-4 w-4" /> Varsayilana Don
        </Button>
        <Button onClick={handleSave} className="gap-2" variant={saved ? "success" : "default"}>
          <Save className="h-4 w-4" /> {saved ? "Kaydedildi!" : "Kaydet"}
        </Button>
      </div>
    </div>
  );
}

function ThresholdInput({
  label,
  description,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-24 h-9 px-3 rounded-lg border border-slate-300 text-sm text-right focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}
