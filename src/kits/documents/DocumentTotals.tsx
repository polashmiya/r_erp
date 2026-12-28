export interface TotalRow {
  label: string;
  value: string;
  strong?: boolean;
}

export function DocumentTotals({ rows }: { rows: TotalRow[] }) {
  return (
    <dl className="erp-totals">
      {rows.map(({ label, value, strong }) => (
        <div key={label} className={strong ? 'is-strong' : undefined}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
