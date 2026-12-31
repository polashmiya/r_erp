import { useId } from 'react';
import { ChartPlot } from './ChartPlot';
import { chartColors } from './colors';
import { linePath } from './scale';

export interface TrendSeries {
  name: string;
  values: number[];
}

export interface TrendChartProps {
  label: string;
  labels: string[];
  current: TrendSeries;
  previous: TrendSeries;
  format?: (value: number) => string;
  height?: number;
}

export function TrendChart({
  label,
  labels,
  current,
  previous,
  format = String,
  height,
}: TrendChartProps) {
  const fill = useId();
  const last = labels.length - 1;

  return (
    <ChartPlot
      label={label}
      labels={labels}
      max={Math.max(...current.values, ...previous.values)}
      format={format}
      height={height}
      tip={(index) => [
        {
          name: current.name,
          value: format(current.values[index] ?? 0),
          color: chartColors.main,
        },
        {
          name: previous.name,
          value: format(previous.values[index] ?? 0),
          color: chartColors.past,
        },
      ]}
    >
      {({ x, y, active = last }) => {
        const pathOf = (values: number[]) =>
          linePath(values.map((value, index) => [x(index), y(value)] as const));
        const main = pathOf(current.values);
        return (
          <>
            <defs>
              <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColors.main} stopOpacity="0.28" />
                <stop offset="100%" stopColor={chartColors.main} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${main} V${y(0)} H${x(0)} Z`} fill={`url(#${fill})`} />
            <path
              d={pathOf(previous.values)}
              className="erp-chart__line"
              stroke={chartColors.past}
            />
            <path d={main} className="erp-chart__line" stroke={chartColors.main} />
            <circle
              cx={x(active)}
              cy={y(current.values[active] ?? 0)}
              r={5}
              className="erp-chart__dot"
              fill={chartColors.main}
            />
          </>
        );
      }}
    </ChartPlot>
  );
}
