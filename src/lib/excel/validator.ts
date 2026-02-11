import { MAX_FILE_SIZE } from "@/lib/constants";

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Dosya tipini ve boyutunu dogrular.
 */
export function validateFile(
  file: { size: number; type: string; name: string }
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (file.size > MAX_FILE_SIZE) {
    errors.push({
      field: "file",
      message: `Dosya boyutu cok buyuk. Maksimum ${MAX_FILE_SIZE / 1024 / 1024}MB.`,
    });
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !["xlsx", "xls"].includes(ext)) {
    errors.push({
      field: "file",
      message: "Sadece .xlsx ve .xls dosyalari kabul edilir.",
    });
  }

  return errors;
}

/**
 * Sayfa verisinin islenebilir olup olmadigini dogrular.
 */
export function validateSheetData(
  rows: Record<string, unknown>[],
  requiredColumns: string[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (rows.length === 0) {
    errors.push({
      field: "rows",
      message: "Sayfa bos, veri bulunamadi.",
    });
    return errors;
  }

  const firstRow = rows[0];
  const availableColumns = Object.keys(firstRow);

  for (const col of requiredColumns) {
    if (!availableColumns.includes(col)) {
      errors.push({
        field: col,
        message: `"${col}" kolonu bulunamadi.`,
      });
    }
  }

  return errors;
}
