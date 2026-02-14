"use client";

import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import type { PageComparison } from "@/types/gsc";

interface Props {
  pages: PageComparison[];
  maxItems?: number;
}

export function ClicksVsImpressionsChart({ pages, maxItems = 50 }: Props) {
  const data = pages.slice(0, maxItems).map((p) => ({
    impressions: p.period2.totalImpressions,
    clicks: p.period2.totalClicks,
    page: p.page.length > 50 ? p.page.slice(0, 47) + "..." : p.page,
    ctr: (p.period2.avgCTR * 100).toFixed(2),
    isZeroClick: p.period2.totalClicks === 0,
  }));

  const zeroClickData = data.filter((d) => d.isZeroClick);
  const normalData = data.filter((d) => !d.isZeroClick);

  return (
    <ResponsiveContainer width="100%" height={350}>
      <ScatterChart margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          type="number"
          dataKey="impressions"
          name="Gosterim"
          tick={{ fontSize: 11 }}
          label={{ value: "Gosterim", position: "bottom", fontSize: 12 }}
        />
        <YAxis
          type="number"
          dataKey="clicks"
          name="Tiklama"
          tick={{ fontSize: 11 }}
          label={{ value: "Tiklama", angle: -90, position: "insideLeft", fontSize: 12 }}
        />
        <Tooltip
          content={({ payload }) => {
            if (!payload || !payload[0]) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-white p-2 rounded-lg shadow-lg border border-slate-200 text-xs">
                <p className="font-medium text-slate-800 mb-1">{d.page}</p>
                <p>Gosterim: {d.impressions}</p>
                <p>Tiklama: {d.clicks}</p>
                <p>CTR: %{d.ctr}</p>
              </div>
            );
          }}
        />
        {normalData.length > 0 && (
          <Scatter name="Normal" data={normalData} fill={CHART_COLORS.info} opacity={0.7} />
        )}
        {zeroClickData.length > 0 && (
          <Scatter name="Sifir Tiklama" data={zeroClickData} fill={CHART_COLORS.negative} opacity={0.8} />
        )}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
