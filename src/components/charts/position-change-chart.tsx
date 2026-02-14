"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import type { KeywordComparison } from "@/types/gsc";

interface Props {
  data: KeywordComparison[];
  maxItems?: number;
}

export function PositionChangeChart({ data, maxItems = 15 }: Props) {
  const chartData = data.slice(0, maxItems).map((kw) => ({
    name: kw.query.length > 30 ? kw.query.slice(0, 27) + "..." : kw.query,
    change: parseFloat(kw.positionChange.toFixed(1)),
    fullQuery: kw.query,
  }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 32)}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis
          type="category"
          dataKey="name"
          width={180}
          tick={{ fontSize: 11 }}
        />
        <Tooltip
          content={({ payload }) => {
            if (!payload || !payload[0]) return null;
            const d = payload[0].payload;
            const v = d.change;
            return (
              <div className="bg-white p-2 rounded-lg shadow-lg border border-slate-200 text-xs">
                <p className="font-medium text-slate-800 mb-1">{d.fullQuery}</p>
                <p>Degisim: {v > 0 ? "+" : ""}{v} pozisyon</p>
              </div>
            );
          }}
        />
        <Bar dataKey="change" radius={[0, 4, 4, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.change < 0 ? CHART_COLORS.positive : CHART_COLORS.negative}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
