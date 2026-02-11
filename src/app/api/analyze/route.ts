import { NextRequest, NextResponse } from "next/server";
import { readSheetData } from "@/lib/excel/parser";
import { runAnalysis } from "@/lib/analysis/engine";
import type { ColumnMapping } from "@/types/excel";
import type { AnalysisThresholds } from "@/types/analysis";

interface AnalyzeRequest {
  period1Sheet: string;
  period2Sheet: string;
  period1Mapping: ColumnMapping;
  period2Mapping: ColumnMapping;
  period1Label: string;
  period2Label: string;
  thresholds?: Partial<AnalysisThresholds>;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const configStr = formData.get("config") as string | null;

    if (!file || !configStr) {
      return NextResponse.json(
        { error: "Dosya ve yapilandirma bilgisi gereklidir." },
        { status: 400 }
      );
    }

    const config: AnalyzeRequest = JSON.parse(configStr);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Iki donemi ayri ayri oku
    const period1Rows = await readSheetData(
      buffer,
      config.period1Sheet,
      config.period1Mapping
    );
    const period2Rows = await readSheetData(
      buffer,
      config.period2Sheet,
      config.period2Mapping
    );

    if (period1Rows.length === 0 && period2Rows.length === 0) {
      return NextResponse.json(
        { error: "Her iki donemde de veri bulunamadi." },
        { status: 400 }
      );
    }

    // Analizi calistir
    const result = runAnalysis(
      { label: config.period1Label, rows: period1Rows },
      { label: config.period2Label, rows: period2Rows },
      file.name,
      config.thresholds
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analiz hatasi:", error);
    const message =
      error instanceof Error ? error.message : "Analiz sirasinda bir hata olustu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
