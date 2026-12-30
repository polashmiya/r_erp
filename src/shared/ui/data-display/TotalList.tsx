import type { ReactNode } from 'react';

export interface TotalRow {
  label: string;
  value: ReactNode;
  strong?: boolean;
}

export function TotalList({ rows, className }: { rows: TotalRow[]; className?: string }) {
  return (
    <dl className={className ?? 'erp-totals'}>
      {rows.map(({ label, value, strong }) => (
        <div key={label} className={strong ? 'is-strong' : undefined}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
