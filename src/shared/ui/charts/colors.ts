export const chartColors = {
  main: 'var(--erp-primary)',
  past: 'var(--erp-chart-past)',
  ink: 'var(--erp-text-strong)',
};

export const chartHue = (slot: number) => `var(--erp-chart-${slot})`;

export const chartShade = (percent: number) =>
  `color-mix(in srgb, var(--erp-primary) ${percent}%, var(--erp-surface))`;
