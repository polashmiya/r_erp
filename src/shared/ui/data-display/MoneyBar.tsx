import type { ReactNode } from 'react';
import { ProgressBar } from './BarList';
import { TotalList, type TotalRow } from './TotalList';

export interface MoneyProgress {
  percent: number;
  done: ReactNode;
  left?: ReactNode;
}

export interface MoneyBarProps {
  rows: TotalRow[];
  progress?: MoneyProgress;
}

export function MoneyBar({ rows, progress }: MoneyBarProps) {
  return (
    <section className="erp-card erp-money">
      <TotalList rows={rows} className="erp-sums" />
      {progress && (
        <div className="erp-money__progress">
          <div>
            <span>{progress.done}</span>
            <strong>{progress.left}</strong>
          </div>
          <ProgressBar percent={progress.percent} />
        </div>
      )}
    </section>
  );
}
