const TIP_GAP = 12;

export interface ChartKey {
  name: string;
  color: string;
  isLine?: boolean;
}

export interface ChartTipRow extends ChartKey {
  value: string;
}

const Swatch = ({ color, isLine }: Pick<ChartKey, 'color' | 'isLine'>) => (
  <i className={isLine ? 'is-line' : 'is-bar'} style={{ background: color }} />
);

export function ChartTip({
  title,
  rows,
  left,
  top = 0,
  isBefore,
}: {
  title: string;
  rows: ChartTipRow[];
  left: number;
  top?: number;
  isBefore: boolean;
}) {
  return (
    <div
      className={`erp-chart__tip${isBefore ? ' is-before' : ''}`}
      style={{ top, left: left + (isBefore ? -TIP_GAP : TIP_GAP) }}
    >
      <span className="erp-chart__tiptitle">{title}</span>
      {rows.map((row) => (
        <span key={row.name}>
          <Swatch color={row.color} isLine />
          <strong>{row.value}</strong>
          {row.name}
        </span>
      ))}
    </div>
  );
}

export function ChartLegend({ items }: { items: ChartKey[] }) {
  return (
    <span className="erp-legend">
      {items.map((item) => (
        <span key={item.name}>
          <Swatch {...item} />
          {item.name}
        </span>
      ))}
    </span>
  );
}
