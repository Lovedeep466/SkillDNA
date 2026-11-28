// Chart colours come from CSS variables in index.css, so charts follow the light and dark theme.
export const OVERALL_COLOR = "var(--chart-overall)";

export const CHART_COLORS = Array.from({ length: 8 }, (_, index) => `var(--chart-${index + 1})`);

export const CHART_MUTED = "var(--chart-muted)"; // a quiet bar or dot
export const CHART_GRID = "var(--color-line)";
export const CHART_TICK = "var(--color-muted)";
export const CHART_TEXT = "var(--color-ink)";

export const CHART_TOOLTIP = {
  borderRadius: 12,
  border: "1px solid var(--color-line)",
  backgroundColor: "var(--color-surface)",
  color: "var(--color-ink)",
  fontSize: 12,
};