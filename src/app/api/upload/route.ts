import { NextRequest, NextResponse } from "next/server";
import { parseExcelFile } from "@/lib/excel/parser";
import { validateFile } from "@/lib/excel/validator";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Dosya bulunamadi. Lutfen bir Excel dosyasi yukleyin." },
        { status: 400 }
      );
    }

    // Dosya dogrulama
    const errors = validateFile({
      size: file.size,
      type: file.type,
      name: file.name,
    });

    if (errors.length > 0) {
      return NextResponse.json(
        { error: errors[0].message, errors },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await parseExcelFile(buffer, file.name);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Upload hatasi:", error);
    return NextResponse.json(
      { error: "Dosya islenirken bir hata olustu." },
      { status: 500 }
    );
  }
}
