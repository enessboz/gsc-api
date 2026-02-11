import { NextRequest, NextResponse } from "next/server";
import type { AnalysisResult } from "@/types/analysis";

export async function POST(request: NextRequest) {
  try {
    const result: AnalysisResult = await request.json();

    // PDF icerigi JSON olarak dondur (client tarafinda render edilecek)
    return NextResponse.json({
      success: true,
      data: result,
      message: "PDF raporu client tarafinda olusturulacak.",
    });
  } catch (error) {
    console.error("PDF export hatasi:", error);
    return NextResponse.json(
      { error: "PDF raporu olusturulurken bir hata olustu." },
      { status: 500 }
    );
  }
}
