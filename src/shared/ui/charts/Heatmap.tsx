import { useState, type PointerEvent } from 'react';
import { ChartTip } from './ChartTip';
import { chartColors, chartShade } from './colors';

const SHADE_MIN = 8;
const SCALE_STEPS = [0, 0.25, 0.5, 0.75, 1];

export interface HeatmapProps {
  name: string;
  rows: string[];
  columns: string[];
  values: number[][];
  format?: (value: number) => string;
  less: string;
  more: string;
}

interface Spot {
  title: string;
  value: number;
  left: number;
  top: number;
  isBefore: boolean;
}

export function Heatmap({
  name,
  rows,
  columns,
  values,
  format = String,
  less,
  more,
}: HeatmapProps) {
  const [spot, setSpot] = useState<Spot>();
  const max = Math.max(1, ...values.flat());
  const shadeOf = (share: number) => chartShade(SHADE_MIN + share * (100 - SHADE_MIN));

  const show = (title: string, value: number, at: number) => (event: PointerEvent<HTMLElement>) => {
    const { offsetLeft, offsetTop, offsetWidth } = event.currentTarget;
    const isBefore = at >= columns.length / 2;
    setSpot({
      title,
      value,
      isBefore,
      left: offsetLeft + (isBefore ? 0 : offsetWidth),
      top: offsetTop,
    });
  };

  return (
    <div className="erp-heat" onPointerLeave={() => setSpot(undefined)}>
      <div
        className="erp-heat__grid"
        role="img"
        aria-label={name}
        style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {rows.map((row, index) => [
          <span key={row} className="erp-heat__row">
            {row}
          </span>,
          ...columns.map((column, at) => {
            const value = values[index]?.[at] ?? 0;
            return (
              <i
                key={`${row}-${column}`}
                style={{ background: shadeOf(value / max) }}
                onPointerEnter={show(`${row}, ${column}`, value, at)}
              />
            );
          }),
        ])}
        <span />
        {columns.map((column) => (
          <span key={column} className="erp-heat__column">
            {column}
          </span>
        ))}
      </div>
      <div className="erp-heat__scale">
        {less}
        {SCALE_STEPS.map((share) => (
          <i key={share} style={{ background: shadeOf(share) }} />
        ))}
        {more}
      </div>
      {spot && (
        <ChartTip
          title={spot.title}
          left={spot.left}
          top={spot.top}
          isBefore={spot.isBefore}
          rows={[{ name, value: format(spot.value), color: chartColors.main }]}
        />
      )}
    </div>
  );
}
