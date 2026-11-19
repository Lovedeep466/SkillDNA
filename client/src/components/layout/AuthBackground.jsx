// Decorative background for the login and register pages:
// a DNA helix with a soft glow behind it, and a few skill tags floating beside it.
// It uses the theme colours, so changing the brand colour in index.css updates it too.

const WIDTH = 440;
const HEIGHT = 960;
const AMPLITUDE = 130;
const TURNS = 2.5; // full twists from top to bottom
const STEPS = 120; // points used to draw each strand smoothly
const RUNGS = 30;

const angleAt = (y, phase) => (y / HEIGHT) * TURNS * 2 * Math.PI + phase;
const xAt = (y, phase) => WIDTH / 2 + AMPLITUDE * Math.sin(angleAt(y, phase));

const strandPath = (phase) =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const y = (i / STEPS) * HEIGHT;
    return `${i === 0 ? "M" : "L"}${xAt(y, phase).toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

const rungs = Array.from({ length: RUNGS }, (_, i) => {
  const y = ((i + 0.5) / RUNGS) * HEIGHT;
  return {
    y,
    xA: xAt(y, 0),
    xB: xAt(y, Math.PI),
    aInFront: Math.cos(angleAt(y, 0)) > 0, // which strand is nearer the viewer at this height
  };
});

// Skill names floating beside the helix. Position is where each one sits on wide screens.
const tags = [
  { name: "React", position: "left-[9%] top-[20%] -rotate-3", dot: "bg-primary-600" },
  { name: "Node.js", position: "left-[17%] top-[46%] rotate-2", dot: "bg-primary-200" },
  { name: "Git", position: "left-[8%] bottom-[20%] -rotate-2", dot: "bg-primary-600" },
  { name: "MongoDB", position: "right-[10%] top-[23%] rotate-3", dot: "bg-primary-200" },
  { name: "DSA", position: "right-[17%] top-[50%] -rotate-2", dot: "bg-primary-600" },
  { name: "SQL", position: "right-[9%] bottom-[19%] rotate-2", dot: "bg-primary-200" },
];

export default function AuthBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute left-1/2 top-1/2 h-[95vmin] w-[95vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(closest-side, var(--color-primary-100), transparent)" }}
      />

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-12 opacity-60"
        style={{ height: "135%", aspectRatio: `${WIDTH} / ${HEIGHT}` }}
      >
        <path d={strandPath(0)} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-primary-200" />
        <path
          d={strandPath(Math.PI)}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-primary-200"
        />

        {rungs.map((rung) => (
          <g key={rung.y}>
            <line
              x1={rung.xA}
              y1={rung.y}
              x2={rung.xB}
              y2={rung.y}
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-primary-100"
            />
            <circle
              cx={rung.xA}
              cy={rung.y}
              r={rung.aInFront ? 8 : 5}
              className={rung.aInFront ? "fill-primary-600" : "fill-primary-200"}
            />
            <circle
              cx={rung.xB}
              cy={rung.y}
              r={rung.aInFront ? 5 : 8}
              className={rung.aInFront ? "fill-primary-200" : "fill-primary-600"}
            />
          </g>
        ))}
      </svg>

      {tags.map((tag) => (
        <span
          key={tag.name}
          className={`absolute hidden items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-sm lg:inline-flex ${tag.position}`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${tag.dot}`} />
          {tag.name}
        </span>
      ))}
    </div>
  );
}
