"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileSpreadsheet,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useAnalysisStore } from "@/store/analysis-store";
import type { ExcelParseResult, ColumnMapping } from "@/types/excel";

type Step = "upload" | "configure" | "analyze";

export default function UploadPage() {
  const router = useRouter();
  const {
    setParseResult,
    setAnalysisResult,
    setUploadState,
    setAnalysisState,
    parseResult,
    uploadedFile,
    isUploading,
    uploadError,
    isAnalyzing,
    analysisError,
  } = useAnalysisStore();

  const [currentStep, setCurrentStep] = useState<Step>("upload");

  // Yapilandirma state
  const [period1Sheet, setPeriod1Sheet] = useState("");
  const [period2Sheet, setPeriod2Sheet] = useState("");
  const [period1Label, setPeriod1Label] = useState("Donem 1");
  const [period2Label, setPeriod2Label] = useState("Donem 2");
  const [period1Mapping, setPeriod1Mapping] = useState<ColumnMapping>({});
  const [period2Mapping, setPeriod2Mapping] = useState<ColumnMapping>({});

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploadState(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || "Dosya yuklenirken bir hata olustu.");
        }

        const result: ExcelParseResult = await response.json();
        setParseResult(result, file);

        // Otomatik sekme secimi
        if (result.sheets.length >= 2) {
          setPeriod1Sheet(result.sheets[0].name);
          setPeriod2Sheet(result.sheets[1].name);
          setPeriod1Mapping(result.suggestedMappings[result.sheets[0].name] || {});
          setPeriod2Mapping(result.suggestedMappings[result.sheets[1].name] || {});
        } else if (result.sheets.length === 1) {
          setPeriod1Sheet(result.sheets[0].name);
          setPeriod2Sheet(result.sheets[0].name);
          setPeriod1Mapping(result.suggestedMappings[result.sheets[0].name] || {});
          setPeriod2Mapping(result.suggestedMappings[result.sheets[0].name] || {});
        }

        setUploadState(false);
        setCurrentStep("configure");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Beklenmeyen bir hata olustu.";
        setUploadState(false, message);
      }
    },
    [setParseResult, setUploadState]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleAnalyze = async () => {
    if (!uploadedFile || !period1Sheet || !period2Sheet) return;

    setAnalysisState(true);

    try {
      const config = {
        period1Sheet,
        period2Sheet,
        period1Mapping,
        period2Mapping,
        period1Label,
        period2Label,
      };

      const formData = new FormData();
      formData.append("file", uploadedFile);
      formData.append("config", JSON.stringify(config));

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Analiz sirasinda bir hata olustu.");
      }

      const result = await response.json();
      setAnalysisResult(result);
      setAnalysisState(false);
      router.push("/analysis");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Analiz sirasinda bir hata olustu.";
      setAnalysisState(false, message);
    }
  };

  const handleSheetChange = (sheetName: string, period: "period1" | "period2") => {
    if (period === "period1") {
      setPeriod1Sheet(sheetName);
      if (parseResult) {
        setPeriod1Mapping(parseResult.suggestedMappings[sheetName] || {});
      }
    } else {
      setPeriod2Sheet(sheetName);
      if (parseResult) {
        setPeriod2Mapping(parseResult.suggestedMappings[sheetName] || {});
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Veri Yukle</h2>
        <p className="text-sm text-slate-500 mt-1">
          Google Search Console Excel dosyanizi yukleyin ve analiz ayarlarini yapilandirin.
        </p>
      </div>

      {/* Adim Gostergesi */}
      <div className="flex items-center gap-2">
        {[
          { step: "upload" as const, label: "Dosya Yukle" },
          { step: "configure" as const, label: "Yapilandir" },
          { step: "analyze" as const, label: "Analiz Et" },
        ].map((s, idx) => (
          <div key={s.step} className="flex items-center gap-2">
            {idx > 0 && <ChevronRight className="h-4 w-4 text-slate-300" />}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                currentStep === s.step
                  ? "bg-indigo-100 text-indigo-700"
                  : s.step === "upload" && currentStep !== "upload"
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {s.step === "upload" && currentStep !== "upload" && (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Adim 1: Dosya Yukleme */}
      {currentStep === "upload" && (
        <Card>
          <CardContent className="p-8">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-indigo-400 bg-indigo-50"
                  : "border-slate-300 hover:border-indigo-300 hover:bg-slate-50"
              }`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-4">
                {isUploading ? (
                  <Loader2 className="h-12 w-12 text-indigo-500 animate-spin" />
                ) : (
                  <div className="p-3 rounded-xl bg-indigo-50">
                    <Upload className="h-8 w-8 text-indigo-500" />
                  </div>
                )}
                <div>
                  <p className="text-base font-medium text-slate-700">
                    {isDragActive
                      ? "Dosyayi buraya birakin..."
                      : isUploading
                        ? "Dosya isleniyor..."
                        : "Excel dosyanizi surukleyip birakin"}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    veya dosya secmek icin tiklayin (.xlsx, .xls - maks. 10MB)
                  </p>
                </div>
              </div>
            </div>

            {uploadError && (
              <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {uploadError}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Adim 2: Yapilandirma */}
      {currentStep === "configure" && parseResult && (
        <div className="space-y-4">
          {/* Dosya Bilgisi */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-8 w-8 text-green-600" />
                <div>
                  <p className="font-medium text-slate-800">{parseResult.fileName}</p>
                  <p className="text-xs text-slate-500">
                    {parseResult.sheets.length} sayfa bulundu -{" "}
                    {(parseResult.fileSize / 1024).toFixed(0)} KB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-xs"
                  onClick={() => {
                    useAnalysisStore.getState().reset();
                    setCurrentStep("upload");
                  }}
                >
                  Degistir
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Donem Secimi */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Donem Secimi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Donem 1 (Eski)
                  </label>
                  <Select value={period1Sheet} onValueChange={(v) => handleSheetChange(v, "period1")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sayfa secin" />
                    </SelectTrigger>
                    <SelectContent>
                      {parseResult.sheets.map((s) => (
                        <SelectItem key={s.name} value={s.name}>
                          {s.name} ({s.rowCount} satir)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="text"
                    value={period1Label}
                    onChange={(e) => setPeriod1Label(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Donem etiketi (ornegin: Ocak 2025)"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Donem 2 (Yeni)
                  </label>
                  <Select value={period2Sheet} onValueChange={(v) => handleSheetChange(v, "period2")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sayfa secin" />
                    </SelectTrigger>
                    <SelectContent>
                      {parseResult.sheets.map((s) => (
                        <SelectItem key={s.name} value={s.name}>
                          {s.name} ({s.rowCount} satir)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="text"
                    value={period2Label}
                    onChange={(e) => setPeriod2Label(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Donem etiketi (ornegin: Temmuz 2025)"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Kolon Eslestirme Onizleme */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kolon Eslestirme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <ColumnPreview
                  label={`Donem 1: ${period1Sheet}`}
                  mapping={period1Mapping}
                  columns={parseResult.sheets.find((s) => s.name === period1Sheet)?.columns || []}
                  onMappingChange={setPeriod1Mapping}
                />
                <ColumnPreview
                  label={`Donem 2: ${period2Sheet}`}
                  mapping={period2Mapping}
                  columns={parseResult.sheets.find((s) => s.name === period2Sheet)?.columns || []}
                  onMappingChange={setPeriod2Mapping}
                />
              </div>
            </CardContent>
          </Card>

          {/* Analizi Baslat */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                useAnalysisStore.getState().reset();
                setCurrentStep("upload");
              }}
            >
              Geri
            </Button>
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !period1Sheet || !period2Sheet}
              className="gap-2"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {isAnalyzing ? "Analiz Ediliyor..." : "Analizi Baslat"}
            </Button>
          </div>

          {isAnalyzing && (
            <Progress value={65} className="animate-pulse-slow" />
          )}

          {analysisError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {analysisError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ColumnPreview({
  label,
  mapping,
  columns,
  onMappingChange,
}: {
  label: string;
  mapping: ColumnMapping;
  columns: string[];
  onMappingChange: (m: ColumnMapping) => void;
}) {
  const fields = [
    { key: "query" as const, label: "Anahtar Kelime (Query)" },
    { key: "page" as const, label: "Sayfa (URL)" },
    { key: "clicks" as const, label: "Tiklama" },
    { key: "impressions" as const, label: "Gosterim" },
    { key: "ctr" as const, label: "CTR" },
    { key: "position" as const, label: "Pozisyon" },
  ];

  return (
    <div>
      <p className="text-sm font-medium text-slate-600 mb-3">{label}</p>
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.key} className="flex items-center gap-2">
            <span className="text-xs text-slate-500 w-32 shrink-0">{field.label}</span>
            <Select
              value={mapping[field.key] || ""}
              onValueChange={(v) =>
                onMappingChange({ ...mapping, [field.key]: v || undefined })
              }
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Sec..." />
              </SelectTrigger>
              <SelectContent>
                {columns.map((col) => (
                  <SelectItem key={col} value={col}>
                    {col}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {mapping[field.key] && (
              <Badge variant="success" className="text-[10px] px-1.5">
                OK
              </Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
