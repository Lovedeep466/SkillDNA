import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useFetch from "../../hooks/useFetch";
import { formatDate } from "../../utils/format";
import {
  CHART_COLORS,
  CHART_GRID,
  CHART_MUTED,
  CHART_TICK,
  CHART_TOOLTIP,
  OVERALL_COLOR,
} from "../../utils/chartColors";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const shortDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short" });

const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

export default function HistoryPage() {
  const { data, loading, error } = useFetch("/skills/history");
  const [picked, setPicked] = useState(null); // null = show the top three skills

  const snapshots = useMemo(() => data || [], [data]);
  const first = snapshots[0];
  const latest = snapshots[snapshots.length - 1];

  const skillNames = useMemo(() => (latest ? latest.skills.map((s) => s.name) : []), [latest]);
  const selected = picked ?? skillNames.slice(0, 3);

  const chartData = useMemo(
    () =>
      snapshots.map((snap) => {
        const row = { date: shortDate(snap.calculatedAt), Overall: snap.overallScore };
        snap.skills.forEach((skill) => {
          row[skill.name] = skill.score;
        });
        return row;
      }),
    [snapshots]
  );

  const changes = useMemo(() => {
    if (snapshots.length < 2) return [];
    const before = Object.fromEntries(first.skills.map((s) => [s.name, s.score]));
    return latest.skills
      .map((s) => ({ name: s.name, change: s.score - (before[s.name] ?? 0), isNew: !(s.name in before) }))
      .filter((s) => s.change !== 0)
      .sort((a, b) => b.change - a.change)
      .slice(0, 6);
  }, [snapshots, first, latest]);

  const toggle = (name) =>
    setPicked(selected.includes(name) ? selected.filter((n) => n !== name) : [...selected, name]);

  const overallChange = latest ? latest.overallScore - first.overallScore : 0;

  return (
    <>
      <PageHeader
        title="Growth"
        subtitle="How your scores change each time you recalculate. One point is saved per day."
      />

      {loading ? (
        <Spinner />
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : snapshots.length === 0 ? (
        <EmptyState
          icon="📈"
          title="No history yet"
          action={
            <Button as={Link} to="/dashboard/skills">
              Calculate my skills
            </Button>
          }
        >
          Every day you recalculate your skills adds a point here, so you can see whether you are improving.
        </EmptyState>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Overall score"
              value={latest.overallScore}
              hint={`Calculated ${formatDate(latest.calculatedAt)}`}
            />
            <StatCard
              label="Change since first snapshot"
              value={signed(overallChange)}
              tone={overallChange > 0 ? "success" : overallChange < 0 ? "danger" : "ink"}
              hint={`First snapshot ${formatDate(first.calculatedAt)}`}
            />
            <StatCard label="Snapshots saved" value={snapshots.length} />
          </div>

          {snapshots.length === 1 && (
            <Alert tone="info">
              You have one snapshot so far. Recalculate on another day to see your trend.
            </Alert>
          )}

          <Card>
            <h2 className="mb-1 font-semibold text-ink">Score over time</h2>
            <p className="mb-4 text-sm text-muted">Choose which skills to compare with your overall score.</p>

            <div className="mb-5 flex flex-wrap gap-2">
              {skillNames.map((name, index) => {
                const on = selected.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(name)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-primary-600 ${
                      on ? "border-line bg-surface text-ink shadow-sm" : "border-transparent bg-page text-muted"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: on ? CHART_COLORS[index % CHART_COLORS.length] : CHART_MUTED }}
                    />
                    {name}
                  </button>
                );
              })}
            </div>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: -12 }}>
                  <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: CHART_TICK }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: CHART_TICK }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="Overall"
                    stroke={OVERALL_COLOR}
                    strokeWidth={3}
                    dot={{ r: 4, fill: "var(--color-surface)", strokeWidth: 2 }}
                    connectNulls
                  />
                  {skillNames.map((name, index) =>
                    selected.includes(name) ? (
                      <Line
                        key={name}
                        type="monotone"
                        name={name}
                        // A function, because names like "Node.js" would be read as a nested path
                        dataKey={(row) => row[name]}
                        stroke={CHART_COLORS[index % CHART_COLORS.length]}
                        strokeWidth={2}
                        dot={{ r: 3, fill: "var(--color-surface)", strokeWidth: 2 }}
                        connectNulls
                      />
                    ) : null
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {changes.length > 0 && (
            <Card>
              <h2 className="mb-4 font-semibold text-ink">Biggest changes since {formatDate(first.calculatedAt)}</h2>
              <ul className="divide-y divide-line">
                {changes.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-4 py-3">
                    <span className="font-medium text-ink">{item.name}</span>
                    <div className="flex items-center gap-3">
                      {item.isNew && <Badge tone="primary">New skill</Badge>}
                      <Badge tone={item.change > 0 ? "success" : "danger"}>{signed(item.change)}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </>
  );
}