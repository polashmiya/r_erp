import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ChartTip, type ChartTipRow } from './ChartTip';
import { labelEvery, niceTicks, textWidth, useWidth } from './scale';

const PAD = { top: 12, right: 8, bottom: 26, left: 12 };
const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export interface PlotArea {
  x: (index: number) => number;
  y: (value: number) => number;
  slot: number;
  active?: number;
}

export interface ChartPlotProps {
  label: string;
  labels: string[];
  min?: number;
  max: number;
  format?: (value: number) => string;
  height?: number;
  cursor?: 'line' | 'band';
  tip: (index: number) => ChartTipRow[];
  children: (area: PlotArea) => ReactNode;
}

export function ChartPlot({
  label,
  labels,
  min = 0,
  max,
  format = String,
  height = 280,
  cursor = 'line',
  tip,
  children,
}: ChartPlotProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number>();

  const ticks = niceTicks(min, max);
  const low = ticks[0] ?? 0;
  const high = ticks.at(-1) ?? 1;
  const left = PAD.left + textWidth(ticks.map(format));
  const slot = Math.max(1, (width - left - PAD.right) / Math.max(1, labels.length));
  const plotHeight = height - PAD.top - PAD.bottom;
  const x = (index: number) => left + slot * (index + 0.5);
  const y = (value: number) => PAD.top + plotHeight * (1 - (value - low) / (high - low));
  const every = labelEvery(labels, slot);
  const inside = (index: number) => Math.min(labels.length - 1, Math.max(0, index));

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const { left: start } = event.currentTarget.getBoundingClientRect();
    setActive(inside(Math.floor((event.clientX - start - left) / slot)));
  };
  const step = (event: KeyboardEvent) => {
    const by = KEY_STEPS[event.key];
    if (!by) return;
    event.preventDefault();
    setActive((index = by > 0 ? -1 : labels.length) => inside(index + by));
  };

  return (
    <div
      ref={ref}
      className="erp-chart"
      style={{ height }}
      role="group"
      tabIndex={0}
      aria-label={label}
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(undefined)}
      onBlur={() => setActive(undefined)}
      onKeyDown={step}
    >
      {width > 0 && labels.length > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                className={`erp-chart__grid${tick === 0 ? ' is-base' : ''}`}
              />
              <text x={left - 8} y={y(tick) + 4} textAnchor="end" className="erp-chart__tick">
                {format(tick)}
              </text>
            </g>
          ))}
          {labels.map(
            (text, index) =>
              (labels.length - 1 - index) % every === 0 && (
                <text
                  key={text}
                  x={x(index)}
                  y={height - 6}
                  textAnchor="middle"
                  className="erp-chart__tick"
                >
                  {text}
                </text>
              ),
          )}
          {active !== undefined && (
            <rect
              x={cursor === 'line' ? x(active) : x(active) - slot / 2}
              y={PAD.top}
              width={cursor === 'line' ? 1 : slot}
              height={plotHeight}
              className={`erp-chart__cursor is-${cursor}`}
            />
          )}
          {children({ x, y, slot, active })}
        </svg>
      )}
      {active !== undefined && (
        <ChartTip
          title={labels[active] ?? ''}
          rows={tip(active)}
          left={x(active)}
          isBefore={x(active) > width / 2}
        />
      )}
    </div>
  );
}
