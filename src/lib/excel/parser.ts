import ExcelJS from "exceljs";
import { autoDetectColumns } from "./column-mapper";
import type { ColumnMapping, ExcelParseResult, ExcelSheetInfo } from "@/types/excel";
import type { GSCRawRow } from "@/types/gsc";

/**
 * Excel dosyasini parse eder ve sayfa bilgilerini dondurur.
 */
export async function parseExcelFile(
  buffer: ArrayBuffer | Uint8Array,
  fileName: string
): Promise<ExcelParseResult> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as ArrayBuffer);

  const sheets: ExcelSheetInfo[] = [];
  const suggestedMappings: Record<string, ColumnMapping> = {};

  workbook.eachSheet((worksheet) => {
    const columns: string[] = [];
    const headerRow = worksheet.getRow(1);

    headerRow.eachCell((cell, colNumber) => {
      const val = cell.value?.toString().trim() || `Kolon ${colNumber}`;
      columns.push(val);
    });

    const sampleRows: Record<string, unknown>[] = [];
    for (let i = 2; i <= Math.min(4, worksheet.rowCount); i++) {
      const row = worksheet.getRow(i);
      const rowData: Record<string, unknown> = {};
      columns.forEach((col, idx) => {
        const cell = row.getCell(idx + 1);
        rowData[col] = cell.value;
      });
      sampleRows.push(rowData);
    }

    // Sayfa tipini tespit et
    const mapping = autoDetectColumns(columns);
    let detectedType: ExcelSheetInfo["detectedType"] = "unknown";
    if (mapping.query) detectedType = "queries";
    else if (mapping.page) detectedType = "pages";

    sheets.push({
      name: worksheet.name,
      rowCount: Math.max(0, worksheet.rowCount - 1), // baslik satiri haric
      columns,
      detectedType,
      sampleRows,
    });

    suggestedMappings[worksheet.name] = mapping;
  });

  return {
    fileName,
    fileSize: buffer.byteLength,
    sheets,
    suggestedMappings,
  };
}

/**
 * Belirli bir sayfanin verilerini GSCRawRow[] olarak oku.
 */
export async function readSheetData(
  buffer: ArrayBuffer | Uint8Array,
  sheetName: string,
  mapping: ColumnMapping
): Promise<GSCRawRow[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as ArrayBuffer);

  const worksheet = workbook.getWorksheet(sheetName);
  if (!worksheet) {
    throw new Error(`"${sheetName}" sayfasi bulunamadi.`);
  }

  const headers: string[] = [];
  const headerRow = worksheet.getRow(1);
  headerRow.eachCell((cell, colNumber) => {
    headers[colNumber - 1] = cell.value?.toString().trim() || "";
  });

  const getColIndex = (mappedName?: string): number => {
    if (!mappedName) return -1;
    return headers.indexOf(mappedName);
  };

  const queryIdx = getColIndex(mapping.query);
  const pageIdx = getColIndex(mapping.page);
  const clicksIdx = getColIndex(mapping.clicks);
  const impressionsIdx = getColIndex(mapping.impressions);
  const ctrIdx = getColIndex(mapping.ctr);
  const positionIdx = getColIndex(mapping.position);

  const rows: GSCRawRow[] = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // baslik satiri

    const getCellNum = (idx: number): number => {
      if (idx < 0) return 0;
      const val = row.getCell(idx + 1).value;
      if (val === null || val === undefined) return 0;
      const num = typeof val === "number" ? val : parseFloat(String(val).replace(",", ".").replace("%", ""));
      return isNaN(num) ? 0 : num;
    };

    const getCellStr = (idx: number): string => {
      if (idx < 0) return "";
      const val = row.getCell(idx + 1).value;
      return val?.toString().trim() || "";
    };

    const query = getCellStr(queryIdx);
    const page = getCellStr(pageIdx);

    // En az query veya page olmali
    if (!query && !page) return;

    let ctr = getCellNum(ctrIdx);
    // CTR 0-100 arasindaysa 0-1'e cevir
    if (ctr > 1) ctr = ctr / 100;

    rows.push({
      query: query || "(bilinmeyen)",
      page: page || "(bilinmeyen)",
      clicks: getCellNum(clicksIdx),
      impressions: getCellNum(impressionsIdx),
      ctr,
      position: getCellNum(positionIdx),
    });
  });

  return rows;
}
