import ExcelJS from "exceljs";
import type { AnalysisResult } from "@/types/analysis";

/**
 * Analiz sonuclarini profesyonel Excel raporuna donusturur.
 */
export async function generateExcelReport(
  result: AnalysisResult
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "GSC Analiz Araci";
  workbook.created = new Date();

  // Stil tanimlari
  const headerStyle: Partial<ExcelJS.Style> = {
    font: { bold: true, color: { argb: "FFFFFFFF" }, size: 11 },
    fill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1e3a5f" },
    },
    alignment: { horizontal: "center", vertical: "middle" },
    border: {
      bottom: { style: "thin", color: { argb: "FF000000" } },
    },
  };

  const positiveStyle: Partial<ExcelJS.Style> = {
    font: { color: { argb: "FF16a34a" }, bold: true },
  };

  const negativeStyle: Partial<ExcelJS.Style> = {
    font: { color: { argb: "FFdc2626" }, bold: true },
  };

  // --- Ozet Sayfasi ---
  const summary = workbook.addWorksheet("Ozet");
  summary.columns = [
    { header: "Metrik", key: "metric", width: 30 },
    { header: result.period1Label, key: "period1", width: 20 },
    { header: result.period2Label, key: "period2", width: 20 },
    { header: "Degisim", key: "change", width: 20 },
  ];
  summary.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });

  const kpi = result.kpiSummary;
  summary.addRows([
    {
      metric: "Ortalama Pozisyon",
      period1: kpi.period1.avgPosition.toFixed(1),
      period2: kpi.period2.avgPosition.toFixed(1),
      change: kpi.changes.avgPositionChange.toFixed(1),
    },
    {
      metric: "Toplam Tiklama",
      period1: kpi.period1.totalClicks,
      period2: kpi.period2.totalClicks,
      change: `%${kpi.changes.clicksChangePercent.toFixed(1)}`,
    },
    {
      metric: "Toplam Gosterim",
      period1: kpi.period1.totalImpressions,
      period2: kpi.period2.totalImpressions,
      change: `%${kpi.changes.impressionsChangePercent.toFixed(1)}`,
    },
    {
      metric: "Ortalama TO (CTR)",
      period1: `%${(kpi.period1.avgCTR * 100).toFixed(2)}`,
      period2: `%${(kpi.period2.avgCTR * 100).toFixed(2)}`,
      change: `%${(kpi.changes.ctrChangeAbsolute * 100).toFixed(2)}`,
    },
    {
      metric: "Toplam Anahtar Kelime",
      period1: kpi.period1.totalKeywords,
      period2: kpi.period2.totalKeywords,
      change: `Yeni: ${kpi.changes.newKeywords} / Kaybedilen: ${kpi.changes.lostKeywords}`,
    },
  ]);

  // --- Yukselen Kelimeler ---
  const rising = workbook.addWorksheet("Yukselen Kelimeler");
  rising.columns = [
    { header: "Anahtar Kelime", key: "query", width: 40 },
    { header: "Sayfa", key: "page", width: 50 },
    { header: "Eski Poz.", key: "pos1", width: 12 },
    { header: "Yeni Poz.", key: "pos2", width: 12 },
    { header: "Degisim", key: "change", width: 12 },
    { header: "Tiklamalar", key: "clicks", width: 14 },
    { header: "Gosterimler", key: "impressions", width: 14 },
  ];
  rising.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });
  result.risingKeywords.forEach((kw) => {
    const row = rising.addRow({
      query: kw.query,
      page: kw.page,
      pos1: kw.period1.position.toFixed(1),
      pos2: kw.period2.position.toFixed(1),
      change: kw.positionChange.toFixed(1),
      clicks: kw.period2.clicks,
      impressions: kw.period2.impressions,
    });
    const changeCell = row.getCell("change");
    changeCell.style = kw.positionChange < 0 ? positiveStyle : negativeStyle;
  });

  // --- Riskli Kelimeler ---
  const risky = workbook.addWorksheet("Riskli Kelimeler");
  risky.columns = [
    { header: "Anahtar Kelime", key: "query", width: 40 },
    { header: "Sayfa", key: "page", width: 50 },
    { header: "Eski Poz.", key: "pos1", width: 12 },
    { header: "Yeni Poz.", key: "pos2", width: 12 },
    { header: "Degisim", key: "change", width: 12 },
    { header: "Eski Tik.", key: "clicks1", width: 14 },
    { header: "Yeni Tik.", key: "clicks2", width: 14 },
  ];
  risky.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });
  result.riskyKeywords.forEach((kw) => {
    const row = risky.addRow({
      query: kw.query,
      page: kw.page,
      pos1: kw.period1.position.toFixed(1),
      pos2: kw.period2.position.toFixed(1),
      change: `+${kw.positionChange.toFixed(1)}`,
      clicks1: kw.period1.clicks,
      clicks2: kw.period2.clicks,
    });
    row.getCell("change").style = negativeStyle;
  });

  // --- Sifir Tiklama ---
  const zeroClick = workbook.addWorksheet("Sifir Tiklama");
  zeroClick.columns = [
    { header: "Sayfa", key: "page", width: 60 },
    { header: "Gosterim", key: "impressions", width: 14 },
    { header: "Tiklama", key: "clicks", width: 12 },
    { header: "Ort. Poz.", key: "position", width: 12 },
    { header: "CTR", key: "ctr", width: 10 },
  ];
  zeroClick.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });
  result.zeroClickPages.forEach((p) => {
    zeroClick.addRow({
      page: p.page,
      impressions: p.period2.totalImpressions,
      clicks: p.period2.totalClicks,
      position: p.period2.avgPosition.toFixed(1),
      ctr: `%${(p.period2.avgCTR * 100).toFixed(2)}`,
    });
  });

  // --- Dusen Sayfalar ---
  const declining = workbook.addWorksheet("Dusen Sayfalar");
  declining.columns = [
    { header: "Sayfa", key: "page", width: 60 },
    { header: "Eski Tik.", key: "clicks1", width: 14 },
    { header: "Yeni Tik.", key: "clicks2", width: 14 },
    { header: "Degisim %", key: "change", width: 14 },
    { header: "Ort. Poz. Degisim", key: "posChange", width: 18 },
  ];
  declining.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });
  result.decliningPages.forEach((p) => {
    const row = declining.addRow({
      page: p.page,
      clicks1: p.period1.totalClicks,
      clicks2: p.period2.totalClicks,
      change: `%${p.clicksChangePercent.toFixed(1)}`,
      posChange: p.avgPositionChange.toFixed(1),
    });
    row.getCell("change").style = negativeStyle;
  });

  // --- Aksiyon Plani ---
  const actions = workbook.addWorksheet("Aksiyon Plani");
  actions.columns = [
    { header: "Oncelik", key: "severity", width: 12 },
    { header: "Baslik", key: "title", width: 50 },
    { header: "Aciklama", key: "description", width: 80 },
    { header: "Etkilenen Sayfa", key: "page", width: 50 },
  ];
  actions.getRow(1).eachCell((cell) => {
    Object.assign(cell, { style: headerStyle });
  });
  const severityLabels: Record<string, string> = {
    critical: "Kritik",
    warning: "Uyari",
    opportunity: "Firsat",
    info: "Bilgi",
  };
  result.actionPlan.forEach((item) => {
    actions.addRow({
      severity: severityLabels[item.severity] || item.severity,
      title: item.title,
      description: item.description,
      page: item.affectedPage || item.affectedQuery || "",
    });
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
