// The picture side of the login and sign up card:
// a DNA helix on the brand colour, with the product promise on top.
// It uses theme colours, so changing the brand colour in index.css updates it.

const WIDTH = 400;
const HEIGHT = 620;
const AMPLITUDE = 105;
const TURNS = 1.7; // full twists from top to bottom
const STEPS = 100; // points used to draw each strand smoothly
const RUNGS = 17;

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

const tags = [
  { name: "React", position: "left-[8%] top-[24%]" },
  { name: "Node.js", position: "right-[24%] top-[47%]" },
  { name: "Git", position: "left-[12%] top-[58%]" },
];

export default function AuthArt() {
  return (
    <div className="relative h-full overflow-hidden bg-primary-600 text-white">
      <div
        className="absolute -left-1/4 -top-1/4 h-full w-full rounded-full"
        style={{ background: "radial-gradient(closest-side, var(--color-primary-500), transparent)" }}
      />

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full rotate-[14deg] scale-125"
        aria-hidden="true"
      >
        <path d={strandPath(0)} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-white/50" />
        <path d={strandPath(Math.PI)} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-white/50" />
        {rungs.map((rung) => (
          <g key={rung.y}>
            <line
              x1={rung.xA}
              y1={rung.y}
              x2={rung.xB}
              y2={rung.y}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="stroke-white/30"
            />
            <circle
              cx={rung.xA}
              cy={rung.y}
              r={rung.aInFront ? 7 : 4.5}
              className={rung.aInFront ? "fill-white" : "fill-primary-200"}
            />
            <circle
              cx={rung.xB}
              cy={rung.y}
              r={rung.aInFront ? 4.5 : 7}
              className={rung.aInFront ? "fill-primary-200" : "fill-white"}
            />
          </g>
        ))}
      </svg>

      {tags.map((tag) => (
        <span
          key={tag.name}
          className={`absolute rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm ${tag.position}`}
        >
          {tag.name}
        </span>
      ))}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-700/90 to-transparent px-8 pb-8 pt-20">
        <h2 className="text-2xl font-bold leading-snug">Skills backed by evidence, not claims.</h2>
        <p className="mt-2 text-sm text-primary-100">
          GitHub, LeetCode and your projects, scored with the proof behind every number.
        </p>
      </div>
    </div>
  );
}
