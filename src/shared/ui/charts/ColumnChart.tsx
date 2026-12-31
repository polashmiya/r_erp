import { ChartPlot } from './ChartPlot';
import { chartColors } from './colors';
import { columnPath, linePath } from './scale';

const COLUMN_MAX = 24;
const COLUMN_GAP = 2;
const SLOT_FILL = 0.66;

export interface ColumnSeries {
  name: string;
  values: number[];
  color: string;
  isDown?: boolean;
}

export interface ColumnChartProps {
  label: string;
  labels: string[];
  series: ColumnSeries[];
  line?: { name: string; values: number[] };
  format?: (value: number) => string;
  height?: number;
}

export function ColumnChart({
  label,
  labels,
  series,
  line,
  format = String,
  height,
}: ColumnChartProps) {
  const up = series.filter((one) => !one.isDown);
  const down = series.filter((one) => one.isDown);

  return (
    <ChartPlot
      label={label}
      labels={labels}
      min={-Math.max(0, ...down.flatMap((one) => one.values))}
      max={Math.max(...up.flatMap((one) => one.values))}
      format={format}
      height={height}
      cursor="band"
      tip={(index) => [
        ...series.map(({ name, color, values }) => ({
          name,
          color,
          value: format(values[index] ?? 0),
        })),
        ...(line
          ? [{ name: line.name, color: chartColors.ink, value: format(line.values[index] ?? 0) }]
          : []),
      ]}
    >
      {({ x, y, slot }) => {
        const room = slot * SLOT_FILL - COLUMN_GAP * (up.length - 1);
        const width = Math.min(COLUMN_MAX, room / up.length);
        const group = up.length * width + (up.length - 1) * COLUMN_GAP;
        const column = (one: ColumnSeries, offset: number) =>
          one.values.map((value, index) => (
            <path
              key={`${one.name}-${labels[index]}`}
              fill={one.color}
              d={columnPath(x(index) + offset, width, y(0), y(one.isDown ? -value : value))}
            />
          ));
        return (
          <>
            {up.map((one, index) => column(one, index * (width + COLUMN_GAP) - group / 2))}
            {down.map((one) => column(one, -width / 2))}
            {line && (
              <path
                d={linePath(line.values.map((value, index) => [x(index), y(value)] as const))}
                className="erp-chart__line"
                stroke={chartColors.ink}
              />
            )}
          </>
        );
      }}
    </ChartPlot>
  );
}
