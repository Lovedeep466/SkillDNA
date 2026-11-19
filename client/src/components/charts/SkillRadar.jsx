import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { CHART_COLORS } from "../../utils/chartColors";

const MAX_SKILLS = 8;
const shorten = (name) => (name.length > 16 ? `${name.slice(0, 15)}…` : name);

// The shape of your skills. Expects skills sorted by score, highest first.
export default function SkillRadar({ skills }) {
  const data = skills.slice(0, MAX_SKILLS).map((skill) => ({
    name: skill.name,
    label: shorten(skill.name),
    score: skill.score,
  }));

  return (
    <div className="h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="78%">
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="label" tick={{ fontSize: 12, fill: "#6b7280" }} />
          <PolarRadiusAxis domain={[0, 100]} angle={90} tick={false} axisLine={false} />
          <Tooltip
            formatter={(value) => [`${value} / 100`, "Score"]}
            labelFormatter={(label, payload) => payload?.[0]?.payload?.name ?? label}
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }}
          />
          <Radar
            dataKey="score"
            stroke={CHART_COLORS[0]}
            fill={CHART_COLORS[0]}
            fillOpacity={0.18}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS[0] }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
