import type { KeywordComparison, PageComparison } from "@/types/gsc";
import type { ActionPlanItem } from "@/types/analysis";
import { v4 as uuidv4 } from "uuid";

/**
 * Analiz sonuclarina gore uygulanabilir aksiyon onerileri uretir.
 */
export function generateActionPlan(
  risingKeywords: KeywordComparison[],
  riskyKeywords: KeywordComparison[],
  zeroClickPages: PageComparison[],
  decliningPages: PageComparison[]
): ActionPlanItem[] {
  const actions: ActionPlanItem[] = [];

  // --- Riskli kelimeler icin aksiyonlar ---
  for (const kw of riskyKeywords.slice(0, 15)) {
    // Sayfa 1'den dusme riski
    if (kw.period1.position <= 10 && kw.period2.position > 10) {
      actions.push({
        id: uuidv4(),
        category: "risky-keywords",
        severity: "critical",
        title: `"${kw.query}" icin acil icerik guncellemesi gerekli`,
        description:
          `"${kw.query}" anahtar kelimesi ilk sayfadan (${kw.period1.position.toFixed(1)}. sira) ` +
          `ikinci sayfaya (${kw.period2.position.toFixed(1)}. sira) dustu. ` +
          `Icerik guncellemesi ve dahili baglanti optimizasyonu yapilmali.`,
        affectedQuery: kw.query,
        affectedPage: kw.page,
        metric: "position",
        currentValue: kw.period2.position,
        previousValue: kw.period1.position,
      });
    } else {
      actions.push({
        id: uuidv4(),
        category: "risky-keywords",
        severity: "warning",
        title: `"${kw.query}" pozisyon kaybi yasaniyor`,
        description:
          `"${kw.query}" ${kw.positionChange.toFixed(1)} sira dustu ` +
          `(${kw.period1.position.toFixed(1)} -> ${kw.period2.position.toFixed(1)}). ` +
          `Icerik tazeligi ve rakip analizi onerilir.`,
        affectedQuery: kw.query,
        affectedPage: kw.page,
        metric: "position",
        currentValue: kw.period2.position,
        previousValue: kw.period1.position,
      });
    }
  }

  // --- Yukselen kelimeler icin firsatlar ---
  for (const kw of risingKeywords.slice(0, 10)) {
    if (kw.period2.position > 3 && kw.period2.position <= 10) {
      actions.push({
        id: uuidv4(),
        category: "rising-keywords",
        severity: "opportunity",
        title: `"${kw.query}" ilk 3'e tasinabilir`,
        description:
          `"${kw.query}" su anda ${kw.period2.position.toFixed(1)}. sirada ve yukselis trendinde. ` +
          `Icerik zenginlestirme ve on-page SEO ile ilk 3'e ulasma potansiyeli yuksek.`,
        affectedQuery: kw.query,
        affectedPage: kw.page,
        metric: "position",
        currentValue: kw.period2.position,
        previousValue: kw.period1.position,
      });
    } else if (kw.period1.position > 10 && kw.period2.position <= 10) {
      actions.push({
        id: uuidv4(),
        category: "rising-keywords",
        severity: "opportunity",
        title: `"${kw.query}" ilk sayfaya yerlesti`,
        description:
          `"${kw.query}" ${Math.abs(kw.positionChange).toFixed(1)} sira yukseldi ve artik ilk sayfada. ` +
          `Bu momentumu korumak icin icerik destegi saglanmali.`,
        affectedQuery: kw.query,
        affectedPage: kw.page,
        metric: "position",
        currentValue: kw.period2.position,
        previousValue: kw.period1.position,
      });
    }
  }

  // --- Sifir tiklama sayfalar icin aksiyonlar ---
  for (const page of zeroClickPages.slice(0, 10)) {
    if (page.period2.avgPosition <= 5) {
      actions.push({
        id: uuidv4(),
        category: "zero-click-pages",
        severity: "warning",
        title: `Meta aciklama optimizasyonu gerekli`,
        description:
          `${page.page} sayfasi ${page.period2.totalImpressions} gosterim aliyor ` +
          `ancak tiklama orani cok dusuk. Ortalama pozisyon ${page.period2.avgPosition.toFixed(1)} ` +
          `oldugu icin sorun meta baslik ve aciklamada. Daha ilgi cekici bir baslik ve aciklama yazin.`,
        affectedPage: page.page,
        metric: "ctr",
        currentValue: page.period2.avgCTR,
      });
    } else {
      actions.push({
        id: uuidv4(),
        category: "zero-click-pages",
        severity: "info",
        title: `Icerik ve pozisyon iyilestirmesi gerekli`,
        description:
          `${page.page} sayfasi ${page.period2.totalImpressions} gosterim aliyor ama tiklama yok. ` +
          `Ortalama pozisyon ${page.period2.avgPosition.toFixed(1)} oldugundan once siralamayI iyilestirin.`,
        affectedPage: page.page,
        metric: "clicks",
        currentValue: page.period2.totalClicks,
      });
    }
  }

  // --- Dusen sayfalar icin aksiyonlar ---
  for (const page of decliningPages.slice(0, 10)) {
    if (page.clicksChangePercent <= -50 && page.period1.totalClicks >= 50) {
      actions.push({
        id: uuidv4(),
        category: "declining-pages",
        severity: "critical",
        title: `Ciddi trafik kaybi tespit edildi`,
        description:
          `${page.page} sayfasinda %${Math.abs(page.clicksChangePercent).toFixed(0)} trafik kaybi var ` +
          `(${page.period1.totalClicks} -> ${page.period2.totalClicks} tiklama). ` +
          `Icerik tazeligi, rakip analizi ve teknik SEO kontrolu onerilir.`,
        affectedPage: page.page,
        metric: "clicks",
        currentValue: page.period2.totalClicks,
        previousValue: page.period1.totalClicks,
      });
    } else {
      actions.push({
        id: uuidv4(),
        category: "declining-pages",
        severity: "warning",
        title: `Trafik dususu izlenmeli`,
        description:
          `${page.page} sayfasinda %${Math.abs(page.clicksChangePercent).toFixed(0)} trafik azalmasi var ` +
          `(${page.period1.totalClicks} -> ${page.period2.totalClicks}). ` +
          `Icerik guncellemesi veya yeni ic linkler eklenmesi degerlendirilmeli.`,
        affectedPage: page.page,
        metric: "clicks",
        currentValue: page.period2.totalClicks,
        previousValue: page.period1.totalClicks,
      });
    }
  }

  // Onceliklendirme: critical > warning > opportunity > info
  const severityOrder = { critical: 0, warning: 1, opportunity: 2, info: 3 };
  actions.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
  );

  return actions;
}
