"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import type { PageComparison } from "@/types/gsc";

interface Props {
  data: PageComparison[];
  maxItems?: number;
}

export function TrafficChangeChart({ data, maxItems = 15 }: Props) {
  const chartData = data.slice(0, maxItems).map((p) => {
    let shortPage = p.page;
    try {
      const u = new URL(p.page);
      shortPage = u.pathname;
    } catch { /* ignore */ }
    if (shortPage.length > 35) shortPage = shortPage.slice(0, 32) + "...";

    return {
      name: shortPage,
      change: p.clicksChangePercent,
      fullPage: p.page,
      prevClicks: p.period1.totalClicks,
      newClicks: p.period2.totalClicks,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 32)}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
        <YAxis type="category" dataKey="name" width={200} tick={{ fontSize: 11 }} />
        <Tooltip
          content={({ payload }) => {
            if (!payload || !payload[0]) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-white p-2 rounded-lg shadow-lg border border-slate-200 text-xs">
                <p className="font-medium text-slate-800 mb-1">{d.fullPage}</p>
                <p>Degisim: %{d.change.toFixed(1)}</p>
                <p>Onceki: {d.prevClicks} -&gt; Yeni: {d.newClicks}</p>
              </div>
            );
          }}
        />
        <Bar dataKey="change" radius={[0, 4, 4, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.change >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
