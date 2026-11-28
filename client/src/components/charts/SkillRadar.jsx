import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { CHART_COLORS, CHART_GRID, CHART_TICK, CHART_TOOLTIP } from "../../utils/chartColors";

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
          <PolarGrid stroke={CHART_GRID} />
          <PolarAngleAxis dataKey="label" tick={{ fontSize: 12, fill: CHART_TICK }} />
          <PolarRadiusAxis domain={[0, 100]} angle={90} tick={false} axisLine={false} />
          <Tooltip
            formatter={(value) => [`${value} / 100`, "Score"]}
            labelFormatter={(label, payload) => payload?.[0]?.payload?.name ?? label}
            contentStyle={CHART_TOOLTIP}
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
