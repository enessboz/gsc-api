"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import type { KeywordComparison } from "@/types/gsc";

interface Props {
  data: KeywordComparison[];
  period1Label: string;
  period2Label: string;
  maxItems?: number;
}

export function TopKeywordsChart({ data, period1Label, period2Label, maxItems = 15 }: Props) {
  const sorted = [...data].sort((a, b) => b.period2.clicks - a.period2.clicks);
  const chartData = sorted.slice(0, maxItems).map((kw) => ({
    name: kw.query.length > 25 ? kw.query.slice(0, 22) + "..." : kw.query,
    [period1Label]: kw.period1.clicks,
    [period2Label]: kw.period2.clicks,
  }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 32)}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey={period1Label} fill={CHART_COLORS.neutral} opacity={0.5} radius={[0, 2, 2, 0]} />
        <Bar dataKey={period2Label} fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
