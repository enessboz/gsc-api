import { NextRequest, NextResponse } from "next/server";
import { generateExcelReport } from "@/lib/excel/exporter";
import type { AnalysisResult } from "@/types/analysis";

export async function POST(request: NextRequest) {
  try {
    const result: AnalysisResult = await request.json();

    const buffer = await generateExcelReport(result);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="gsc-rapor-${new Date().toISOString().split("T")[0]}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Excel export hatasi:", error);
    return NextResponse.json(
      { error: "Excel raporu olusturulurken bir hata olustu." },
      { status: 500 }
    );
  }
}
