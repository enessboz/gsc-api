"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import type { PieLabelRenderProps } from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import type { PageComparison } from "@/types/gsc";

interface Props {
  pages: PageComparison[];
}

const BUCKETS = [
  { label: "%0 (Sifir)", min: 0, max: 0.001, color: CHART_COLORS.negative },
  { label: "%0-1", min: 0.001, max: 0.01, color: "#fb923c" },
  { label: "%1-3", min: 0.01, max: 0.03, color: CHART_COLORS.warning },
  { label: "%3-5", min: 0.03, max: 0.05, color: CHART_COLORS.info },
  { label: "%5-10", min: 0.05, max: 0.10, color: CHART_COLORS.primary },
  { label: "%10+", min: 0.10, max: Infinity, color: CHART_COLORS.positive },
];

function renderLabel(props: PieLabelRenderProps) {
  const name = props.name ?? "";
  const percent = typeof props.percent === "number" ? props.percent : 0;
  return `${name} (${(percent * 100).toFixed(0)}%)`;
}

export function CTRDistributionChart({ pages }: Props) {
  const data = BUCKETS.map((bucket) => ({
    name: bucket.label,
    value: pages.filter((p) => p.period2.avgCTR >= bucket.min && p.period2.avgCTR < bucket.max).length,
    color: bucket.color,
  })).filter((d) => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          dataKey="value"
          label={renderLabel}
          labelLine={{ strokeWidth: 1 }}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
