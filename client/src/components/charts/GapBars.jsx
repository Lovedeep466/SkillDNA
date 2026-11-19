import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS } from "../../utils/chartColors";

// Your score next to the score your target role needs, one pair of bars per skill.
export default function GapBars({ rows }) {
  const data = rows.map((row) => ({
    skill: row.skill,
    "Your score": row.yourScore,
    Required: row.requiredScore,
  }));

  return (
    <div style={{ height: data.length * 54 + 56 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 8 }} barGap={3}>
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="skill"
            width={150}
            tick={{ fontSize: 12, fill: "#111827" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "#f3f4f6" }}
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Your score" fill={CHART_COLORS[0]} radius={[0, 6, 6, 0]} barSize={12} />
          <Bar dataKey="Required" fill="#d1d5db" radius={[0, 6, 6, 0]} barSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
